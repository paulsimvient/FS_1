# Frontend Dockerfile for React app
FROM node:18-alpine as build
WORKDIR /app
COPY package.json package-lock.json ./
COPY tsconfig.json ./
COPY tsconfig.node.json ./
COPY vite.config.ts ./
COPY index.html ./
COPY index-digital-thread.html ./
COPY src ./src
COPY src-digital-thread ./src-digital-thread
COPY public ./public
RUN npm ci
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"] 