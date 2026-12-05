# Receita portátil preparada; não foi realizado deploy ou instalada a ferramenta Docker.
FROM node:24.22.3-bookworm-slim AS build
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@10.14.0 --activate
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --strict-peer-dependencies
COPY . .
ARG PUBLIC_SERVER_URL=http://localhost:3000
# Valores exclusivamente efémeros de compilação; nunca são credenciais de execução.
RUN PAYLOAD_SECRET=$(node -e "process.stdout.write(require('node:crypto').randomBytes(48).toString('hex'))") DATABASE_URL=postgresql://build@127.0.0.1:5432/build NEXT_PUBLIC_SERVER_URL="$PUBLIC_SERVER_URL" pnpm build

FROM node:24.22.3-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000 MEDIA_DIR=/app/storage/media
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
RUN mkdir -p storage/media && chown -R node:node storage
USER node
EXPOSE 3000
VOLUME ["/app/storage/media"]
CMD ["node", "server.js"]
