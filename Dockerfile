# Étape 1 : construire le front
FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
# --ignore-scripts : aucun script d'installation des dépendances n'est exécuté
RUN npm ci --ignore-scripts
# Copie explicite des seuls fichiers utiles au build (pas de « COPY . . »)
COPY next.config.js tsconfig.json next-env.d.ts .eslintrc.json ./
COPY app ./app
COPY components ./components
COPY layout ./layout
COPY lib ./lib
COPY public ./public
COPY styles ./styles
COPY types ./types
# L'adresse de la Gateway est figée au moment du build (rewrites de next.config.js)
ARG API_GATEWAY_URL=http://api-gateway:8080
ENV API_GATEWAY_URL=$API_GATEWAY_URL NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# Étape 2 : image finale, sans les outils de développement
FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts
COPY --from=build /app/.next ./.next
COPY --from=build /app/public ./public
COPY --from=build /app/next.config.js ./
USER node
EXPOSE 3000
CMD ["node", "node_modules/next/dist/bin/next", "start", "-p", "3000"]
