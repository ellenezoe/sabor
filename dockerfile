# Imagem Node.js leve
FROM node:24-alpine

ENV NODE_ENV=production

WORKDIR /app

# Instala só as dependências de produção (usa o package-lock.json)
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Copia o restante do projeto
COPY . .

# Pasta de uploads (no Render, monte o disco persistente aqui) e permissão para o usuário "node"
RUN mkdir -p /app/uploads && chown -R node:node /app
USER node

# O Render injeta PORT; localmente o padrão é 3000
ENV PORT=3000
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://127.0.0.1:${PORT}/status || exit 1

CMD ["node", "app.js"]
