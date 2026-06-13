# ============================================================
# SalaRoom — Dockerfile
# ============================================================

# ---- Build Stage ----
FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# ---- Production Stage ----
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV NEXT_PUBLIC_SOCKET_URL=http://localhost:4000

COPY --from=builder /app/package.json /app/package-lock.json ./
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/server ./server
COPY --from=builder /app/next.config.ts ./
COPY --from=builder /app/server.ts ./server.ts

EXPOSE 3000
EXPOSE 4000

CMD ["sh", "-c", "npm start"]
