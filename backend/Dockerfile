FROM node:20-alpine AS builder

# Prisma needs a compatible OpenSSL on Alpine
RUN apk add --no-cache openssl libc6-compat

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY prisma ./prisma
RUN npx prisma generate

COPY . .
# Build API (src/ → dist/) and seed (prisma/seed.ts → dist-seed/)
RUN npm run build

# ─── Production image ────────────────────────────────────────
FROM node:20-alpine AS runner

# Prisma needs a compatible OpenSSL on Alpine
RUN apk add --no-cache openssl libc6-compat

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY prisma ./prisma
RUN npx prisma generate

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/dist-seed ./dist-seed

EXPOSE 4000

CMD ["node", "dist/server.js"]
