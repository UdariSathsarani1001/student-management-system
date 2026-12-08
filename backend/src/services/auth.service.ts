import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { prisma } from '../config/prisma';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { env } from '../config/env';

function hashToken(raw: string): string {
  return crypto.createHash('sha256').update(raw).digest('hex');
}

function refreshTtlMs(): number {
  const ttl = env.REFRESH_TOKEN_TTL; // e.g. "7d"
  const unit = ttl.slice(-1);
  const value = parseInt(ttl.slice(0, -1), 10);
  const map: Record<string, number> = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 };
  return value * (map[unit] ?? 86_400_000);
}

export async function login(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.isActive) {
    return null;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) return null;

  return issueTokens(user.id, user.email, user.role);
}

export async function issueTokens(userId: string, email: string, role: string) {
  // Create a refresh token DB record first to get its id (jti)
  const expiresAt = new Date(Date.now() + refreshTtlMs());
  // We'll sign the token with the record id as jti
  const dbRecord = await prisma.refreshToken.create({
    data: {
      tokenHash: 'placeholder',
      userId,
      expiresAt,
    },
  });

  const rawRefresh = signRefreshToken({ sub: userId, jti: dbRecord.id });
  const tokenHash = hashToken(rawRefresh);

  await prisma.refreshToken.update({
    where: { id: dbRecord.id },
    data: { tokenHash },
  });

  const accessToken = signAccessToken({ sub: userId, email, role });

  return {
    accessToken,
    refreshToken: rawRefresh,
    user: { id: userId, email, role },
  };
}

export async function refreshSession(rawRefreshToken: string) {
  let payload;
  try {
    payload = verifyRefreshToken(rawRefreshToken);
  } catch {
    return null;
  }

  const tokenHash = hashToken(rawRefreshToken);
  const record = await prisma.refreshToken.findUnique({ where: { id: payload.jti } });

  if (
    !record ||
    record.revoked ||
    record.tokenHash !== tokenHash ||
    record.expiresAt < new Date()
  ) {
    return null;
  }

  // Rotate: revoke old, issue new
  await prisma.refreshToken.update({ where: { id: record.id }, data: { revoked: true } });

  const user = await prisma.user.findUnique({ where: { id: payload.sub } });
  if (!user || !user.isActive) return null;

  return issueTokens(user.id, user.email, user.role);
}

export async function logout(rawRefreshToken: string): Promise<boolean> {
  let payload;
  try {
    payload = verifyRefreshToken(rawRefreshToken);
  } catch {
    return false;
  }

  const tokenHash = hashToken(rawRefreshToken);
  const record = await prisma.refreshToken.findUnique({ where: { id: payload.jti } });

  if (!record || record.tokenHash !== tokenHash) return false;

  await prisma.refreshToken.update({ where: { id: record.id }, data: { revoked: true } });
  return true;
}
