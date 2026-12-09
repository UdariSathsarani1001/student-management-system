import { Request, Response } from 'express';
import * as authService from '../services/auth.service';
import { AuthenticatedRequest } from '../middleware/authenticate';
import { ok, unauthorized, serverError } from '../utils/response';
import { prisma } from '../config/prisma';
import { env } from '../config/env';

const COOKIE_NAME = 'refreshToken';

function cookieOptions() {
  const isProduction = env.COOKIE_SECURE;
  return {
    httpOnly: true,
    secure: isProduction,
    // SameSite=None is required when frontend and backend are on different
    // domains (e.g. separate Vercel deployments). It must be paired with
    // Secure=true. For local dev (same localhost), 'lax' is fine.
    sameSite: (isProduction ? 'none' : 'lax') as 'none' | 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in ms
    path: '/',
  };
}

export async function login(req: Request, res: Response): Promise<void> {
  try {
    const { email, password } = req.body as { email: string; password: string };
    const result = await authService.login(email, password);
    if (!result) {
      unauthorized(res, 'Invalid email or password');
      return;
    }

    res.cookie(COOKIE_NAME, result.refreshToken, cookieOptions());
    ok(res, { accessToken: result.accessToken, user: result.user });
  } catch (e) {
    console.error(e);
    serverError(res);
  }
}

export async function refresh(req: Request, res: Response): Promise<void> {
  try {
    const rawToken: string | undefined = req.cookies?.[COOKIE_NAME];
    if (!rawToken) {
      unauthorized(res, 'No refresh token provided');
      return;
    }

    const result = await authService.refreshSession(rawToken);
    if (!result) {
      res.clearCookie(COOKIE_NAME);
      unauthorized(res, 'Invalid or expired refresh token');
      return;
    }

    res.cookie(COOKIE_NAME, result.refreshToken, cookieOptions());
    ok(res, { accessToken: result.accessToken, user: result.user });
  } catch (e) {
    console.error(e);
    serverError(res);
  }
}

export async function logout(req: Request, res: Response): Promise<void> {
  try {
    const rawToken: string | undefined = req.cookies?.[COOKIE_NAME];
    if (rawToken) {
      await authService.logout(rawToken);
    }
    res.clearCookie(COOKIE_NAME, { path: '/' });
    ok(res, { message: 'Logged out successfully' });
  } catch (e) {
    console.error(e);
    serverError(res);
  }
}

export async function me(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: {
        id: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        student: {
          select: {
            id: true,
            studentNumber: true,
            fullName: true,
            phone: true,
            dateOfBirth: true,
            address: true,
          },
        },
      },
    });
    ok(res, user);
  } catch (e) {
    console.error(e);
    serverError(res);
  }
}
