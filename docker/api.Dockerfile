# ============================================================
# Multi-stage build for the API
# ============================================================

# ---------- Stage 1: deps ----------
FROM node:20-alpine AS deps
WORKDIR /app

# Cài deps cho monorepo workspace (only api dependencies + prisma)
COPY package.json package-lock.json* ./
COPY apps/api/package.json ./apps/api/

RUN npm ci --workspace=apps/api --include-workspace-root

# ---------- Stage 2: builder ----------
FROM node:20-alpine AS builder
RUN apk add --no-cache openssl
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
# NOTE: npm workspaces hoist mọi deps lên root node_modules,
# không có /app/apps/api/node_modules nên không COPY dòng đó.
COPY package.json package-lock.json* ./
COPY apps/api ./apps/api

WORKDIR /app/apps/api

# Generate prisma client + build TS
RUN npx prisma generate
RUN npx tsc

# ---------- Stage 3: runner ----------
FROM node:20-alpine AS runner
RUN apk add --no-cache openssl
WORKDIR /app

ENV NODE_ENV=production

# Cài chỉ runtime deps cho production
COPY package.json package-lock.json* ./
COPY apps/api/package.json ./apps/api/
RUN npm ci --workspace=apps/api --include-workspace-root --omit=dev

# Prisma CLI + tsx là devDependencies nên --omit=dev bỏ qua, nhưng runbook prod
# cần `prisma migrate deploy`, `prisma db seed` (tsx) và `search:sync-products`
# (tsx) chạy TRONG container. Cài vào prefix riêng + symlink binary vào PATH để
# không phải npm-install lại toàn bộ tree và không npx-fetch mạng lúc runtime
# (nondeterministic + phụ thuộc egress). Pin đúng version khớp package.json.
RUN npm install --prefix /opt/prodtools --omit=dev prisma@5.18.0 tsx@4.16.0 \
 && ln -sf /opt/prodtools/node_modules/.bin/prisma /usr/local/bin/prisma \
 && ln -sf /opt/prodtools/node_modules/.bin/tsx /usr/local/bin/tsx
ENV PATH="/opt/prodtools/node_modules/.bin:${PATH}"

# Copy build artifacts
COPY --from=builder /app/apps/api/dist ./apps/api/dist
COPY --from=builder /app/apps/api/prisma ./apps/api/prisma
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma
# scripts/ (sync-products-to-meilisearch.ts, seed-locations.ts...) cần cho
# `npm run search:sync-products` trong runbook — nếu không copy, lệnh thiếu file.
COPY --from=builder /app/apps/api/scripts ./apps/api/scripts

# Non-root user + writable local uploads & studio cutout volume mountpoint
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 mtf && \
    mkdir -p /app/apps/api/public/uploads/studio /app/apps/api/public/uploads/audio && \
    chown -R mtf:nodejs /opt/prodtools /app/apps/api/public
USER mtf

EXPOSE 4000

# Healthcheck cho ALB target group
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://127.0.0.1:4000/health || exit 1

WORKDIR /app/apps/api
CMD ["node", "dist/index.js"]
