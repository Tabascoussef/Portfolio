#!/bin/sh
set -eu

if [ "${1:-}" != apache2-foreground ]; then
    exec docker-php-entrypoint "$@"
fi

mkdir -p /var/lib/portfolio bootstrap/cache storage/app/public storage/app/private \
    storage/framework/cache/data storage/framework/sessions storage/framework/views storage/logs

if [ -z "${APP_KEY:-}" ]; then
    key_file=/var/lib/portfolio/app.key
    if [ ! -s "$key_file" ]; then
        (umask 077; php -r 'echo "base64:", base64_encode(random_bytes(32)), PHP_EOL;' > "$key_file")
    fi

    APP_KEY=$(cat "$key_file")
    export APP_KEY
fi

chown -R www-data:www-data bootstrap/cache storage

su -s /bin/sh www-data -c 'php artisan config:clear --no-interaction && php artisan migrate --force --no-interaction && php artisan config:cache --no-interaction'

exec docker-php-entrypoint "$@"
