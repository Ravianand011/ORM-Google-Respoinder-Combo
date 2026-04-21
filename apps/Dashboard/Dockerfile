FROM node:20-alpine

WORKDIR /app

COPY apps/web/package*.json apps/web/
RUN cd apps/web && npm install -g pnpm && pnpm install --frozen-lockfile

COPY apps/web/ .
RUN cd apps/web && pnpm build

FROM nginx:alpine
COPY --from=0 /app/apps/web/dist /usr/share/nginx/html
COPY apps/web/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]