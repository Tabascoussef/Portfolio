FROM php:8.5-apache-bookworm AS runtime

RUN a2enmod rewrite \
    && sed -ri 's!DocumentRoot /var/www/html$!DocumentRoot /var/www/html/public!' /etc/apache2/sites-available/000-default.conf \
    && printf '%s\n' \
        'ServerName localhost' \
        '<Directory /var/www/html/public>' \
        '    AllowOverride All' \
        '    Require all granted' \
        '</Directory>' > /etc/apache2/conf-available/portfolio.conf \
    && a2enconf portfolio \
    && cp "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini" \
    && printf '%s\n' 'upload_max_filesize=8M' 'post_max_size=12M' > "$PHP_INI_DIR/conf.d/portfolio.ini" \
    && docker-php-ext-install -j"$(nproc)" pdo_mysql

WORKDIR /var/www/html

FROM composer:2 AS composer
FROM node:24-bookworm-slim AS node

FROM runtime AS build

COPY --from=composer /usr/bin/composer /usr/local/bin/composer
COPY --from=node /usr/local/bin/node /usr/local/bin/node
COPY --from=node /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/npm

RUN apt-get update \
    && apt-get install -y --no-install-recommends unzip \
    && rm -rf /var/lib/apt/lists/* \
    && ln -s /usr/local/lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm

COPY composer.json composer.lock ./
RUN COMPOSER_ALLOW_SUPERUSER=1 composer install --no-dev --no-interaction --prefer-dist --no-scripts --no-autoloader

COPY package.json package-lock.json .npmrc ./
RUN npm ci --include=dev

COPY . .
RUN mkdir -p bootstrap/cache storage/framework/cache/data storage/framework/sessions storage/framework/views storage/logs \
    && COMPOSER_ALLOW_SUPERUSER=1 composer dump-autoload --no-dev --optimize --no-interaction \
    && npm run build \
    && rm -rf node_modules resources/js/actions resources/js/routes resources/js/wayfinder

FROM runtime

COPY --from=build /var/www/html /var/www/html
COPY --chmod=755 docker-entrypoint.sh /usr/local/bin/portfolio-entrypoint

ENV APP_ENV=production \
    APP_DEBUG=false \
    DB_CONNECTION=mysql \
    LOG_CHANNEL=stderr

EXPOSE 80

ENTRYPOINT ["portfolio-entrypoint"]
CMD ["apache2-foreground"]
