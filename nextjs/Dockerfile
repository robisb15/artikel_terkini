FROM node:24-alpine

WORKDIR /app
COPY nextjs/package.json nextjs/package-lock.json ./
RUN npm ci

COPY nextjs/ ./
ARG LARAVEL_API_URL=http://laravel:8000/api
ENV LARAVEL_API_URL=${LARAVEL_API_URL}
RUN npm run build

ENV NODE_ENV=production
EXPOSE 3000
CMD ["npm", "run", "start", "--", "--hostname", "0.0.0.0"]
