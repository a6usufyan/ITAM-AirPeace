# syntax=docker/dockerfile:1

# Stage 1: Build React + Vite frontend
FROM node:22-alpine AS frontend-builder
WORKDIR /app/frontend

COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci

COPY frontend/ ./
RUN npm run build

# Stage 2: Install Laravel PHP dependencies
FROM composer:2 AS composer-builder
WORKDIR /app/backend

COPY backend/composer.json backend/composer.lock ./
RUN composer install \
    --no-dev \
    --no-scripts \
    --no-interaction \
    --prefer-dist \
    --optimize-autoloader

# Stage 3: Production runtime (PHP-FPM + Nginx)
FROM php:8.4-fpm-alpine AS runtime

RUN apk add --no-cache \
    bash \
    icu-libs \
    libpq \
    nginx \
    oniguruma \
    sqlite-libs \
    && apk add --no-cache --virtual .build-deps \
    icu-dev \
    oniguruma-dev \
    postgresql-dev \
    sqlite-dev \
    && docker-php-ext-install -j$(nproc) \
    bcmath \
    intl \
    mbstring \
    opcache \
    pdo_mysql \
    pdo_pgsql \
    pdo_sqlite \
    && apk del .build-deps \
    && mkdir -p /run/nginx

WORKDIR /var/www/backend

COPY backend/ ./
COPY --from=composer-builder /app/backend/vendor ./vendor
COPY --from=frontend-builder /app/frontend/dist /var/www/frontend

RUN rm -f bootstrap/cache/*.php \
    && mkdir -p storage/framework/cache/data storage/framework/sessions storage/framework/views storage/logs bootstrap/cache \
    && php artisan package:discover --ansi \
    && chown -R www-data:www-data storage bootstrap/cache database

COPY docker/nginx.conf.template /etc/nginx/http.d/default.conf.template
COPY docker/entrypoint.sh /usr/local/bin/entrypoint.sh
RUN printf '[www]\nclear_env = no\n' > /usr/local/etc/php-fpm.d/zz-env.conf \
    && sed -i 's/\r$//' /usr/local/bin/entrypoint.sh \
    && chmod +x /usr/local/bin/entrypoint.sh

ENV PORT=8080
EXPOSE 8080

ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
