# Image de production de l'API. La même image tourne en local et chez l'hébergeur.
FROM node:22-alpine

WORKDIR /app
ENV NODE_ENV=production

# Dépendances d'abord : cette couche reste en cache tant que package*.json ne change pas.
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY src ./src
COPY scripts ./scripts
COPY migrations ./migrations

# Ne jamais exécuter l'application en root.
USER node

EXPOSE 3000
CMD ["node", "src/server.js"]
