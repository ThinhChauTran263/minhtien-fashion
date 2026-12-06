# ============================================================
# Web app Dockerfile (Next.js 14 standalone output)
# Cho phép self-host nếu không deploy trên Vercel
# ============================================================

FROM node:20-alpine AS deps
WORKDIR /app

COPY package.json package-lock.json* ./
COPY apps/web/package.json ./apps/web/
RUN npm ci --workspace=apps/web --include-workspace-root

FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY package.json package-lock.json* ./
COPY apps/web ./apps/web
COPY --from=deps /app/apps/web/node_modules ./apps/web/node_modules

# NEXT_PUBLIC_* được bake vào bundle lúc build nên phải truyền qua build-arg.
# (Xem docker-compose.prod.yml: các arg lấy từ .env.production)
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_SITE_URL
ARG NEXT_PUBLIC_GOOGLE_CLIENT_ID=""
ARG NEXT_PUBLIC_GA_ID=""
ARG NEXT_PUBLIC_FB_PIXEL_ID=""
ARG NEXT_PUBLIC_TAWK_PROPERTY_ID=""
ARG NEXT_PUBLIC_TAWK_WIDGET_ID=""
ARG NEXT_IMAGE_UNOPTIMIZED="false"
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}
ENV NEXT_PUBLIC_SITE_URL=${NEXT_PUBLIC_SITE_URL}
ENV NEXT_PUBLIC_GOOGLE_CLIENT_ID=${NEXT_PUBLIC_GOOGLE_CLIENT_ID}
ENV NEXT_PUBLIC_GA_ID=${NEXT_PUBLIC_GA_ID}
ENV NEXT_PUBLIC_FB_PIXEL_ID=${NEXT_PUBLIC_FB_PIXEL_ID}
ENV NEXT_PUBLIC_TAWK_PROPERTY_ID=${NEXT_PUBLIC_TAWK_PROPERTY_ID}
ENV NEXT_PUBLIC_TAWK_WIDGET_ID=${NEXT_PUBLIC_TAWK_WIDGET_ID}
ENV NEXT_IMAGE_UNOPTIMIZED=${NEXT_IMAGE_UNOPTIMIZED}

WORKDIR /app/apps/web
ENV NODE_OPTIONS="--max-old-space-size=1280"
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

RUN npm install --prefix /opt/sharp --omit=dev sharp@0.33.5
ENV NEXT_SHARP_PATH=/opt/sharp/node_modules/sharp

COPY --from=builder /app/apps/web/public ./apps/web/public
COPY --from=builder --chown=nextjs:nodejs /app/apps/web/.next ./apps/web/.next
COPY --from=builder /app/apps/web/package.json ./apps/web/package.json
COPY --from=builder /app/apps/web/next.config.js ./apps/web/next.config.js
COPY --from=builder /app/apps/web/messages ./apps/web/messages
COPY --from=builder /app/apps/web/src/i18n ./apps/web/src/i18n
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/apps/web/node_modules ./apps/web/node_modules

USER nextjs
EXPOSE 3000

WORKDIR /app/apps/web
CMD ["/app/node_modules/.bin/next", "start"]
