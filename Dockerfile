FROM node:26-slim

ENV NODE_ENV=production \
    API_HOST=0.0.0.0 \
    API_PORT=8080 \
    API_PROTOCOL=http

WORKDIR /home/node

COPY package.json package-lock.json ./
USER node

RUN npm ci --omit=dev --no-audit --no-fund --cache /tmp/npm-cache \
    && rm -rf /tmp/npm-cache

COPY --chown=node:node src ./src

EXPOSE 8080

CMD ["node", "src/index.js"]
