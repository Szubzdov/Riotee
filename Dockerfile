# Coolify buduje sklep z tego pliku.
FROM node:24-alpine AS budowanie
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=budowanie --chown=node:node /app/package.json /app/next.config.ts ./
COPY --from=budowanie --chown=node:node /app/node_modules ./node_modules
COPY --from=budowanie --chown=node:node /app/.next ./.next
COPY --from=budowanie --chown=node:node /app/public ./public
# Aplikacja sama tworzy tabele w bazie z tych plików.
COPY --from=budowanie --chown=node:node /app/drizzle ./drizzle
USER node
EXPOSE 3000
CMD ["npm", "start"]
