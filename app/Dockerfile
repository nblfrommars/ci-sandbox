FROM node:24-alpine AS build

WORKDIR /app
COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build && npm prune --omit=dev --ignore-scripts --no-audit --no-fund

FROM nginx:1.27-alpine

RUN apk add --no-cache nodejs
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY start-container.sh /usr/local/bin/start-container
COPY --from=build /app/dist /usr/share/nginx/html
COPY --from=build /app/backend /app/backend
COPY --from=build /app/node_modules /app/node_modules
RUN sed -i 's/\r$//' /usr/local/bin/start-container && chmod +x /usr/local/bin/start-container

EXPOSE 80
HEALTHCHECK --interval=10s --timeout=3s --start-period=5s CMD wget -q -O - http://127.0.0.1/api/health || exit 1
CMD ["/usr/local/bin/start-container"]
