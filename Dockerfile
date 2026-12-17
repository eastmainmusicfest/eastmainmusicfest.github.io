# Stage 1: Build static bundle with Node
FROM node:20-alpine AS builder
WORKDIR /app

# Install dependencies first for optimal Docker layer caching
COPY package*.json ./
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi

# Copy source and build production dist/
COPY . .
ARG VITE_FORM_ENDPOINT=""
ARG VITE_TURNSTILE_SITE_KEY=""
ENV VITE_FORM_ENDPOINT=${VITE_FORM_ENDPOINT}
ENV VITE_TURNSTILE_SITE_KEY=${VITE_TURNSTILE_SITE_KEY}
RUN npm run build

# Stage 2: Serve static bundle via lightweight Nginx
FROM nginx:alpine AS runner
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
