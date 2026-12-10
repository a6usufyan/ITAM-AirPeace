#!/usr/bin/env bash
set -euo pipefail

cd /var/www/backend

# Ensure required writable directories exist
mkdir -p \
    storage/app/public \
    storage/framework/cache/data \
    storage/framework/sessions \
    storage/framework/views \
    storage/logs \
    bootstrap/cache \
    database

# Default to SQLite if no external DB is configured
if [ "${DB_CONNECTION:-sqlite}" = "sqlite" ]; then
    DB_PATH="${DB_DATABASE:-/var/www/backend/database/database.sqlite}"
    mkdir -p "$(dirname "$DB_PATH")"
    touch "$DB_PATH"
    export DB_DATABASE="$DB_PATH"
fi

chown -R www-data:www-data storage bootstrap/cache database

# Stream Laravel logs to container stderr by default so PaaS Deploy Logs show errors
export LOG_CHANNEL="${LOG_CHANNEL:-stderr}"

# Generate an ephemeral APP_KEY only if the host did not provide one
if [ -z "${APP_KEY:-}" ]; then
    echo "WARNING: APP_KEY is not set; generating an ephemeral key for this boot." >&2
    APP_KEY="$(php artisan key:generate --show --no-interaction)"
    export APP_KEY
fi

# Render Nginx site config for the platform-assigned PORT
LISTEN_PORT="${PORT:-8080}"
sed "s/__PORT__/${LISTEN_PORT}/g" /etc/nginx/http.d/default.conf.template > /etc/nginx/http.d/default.conf

# Run migrations with a brief retry loop in case managed DB is still starting
ATTEMPT=1
MAX_ATTEMPTS=5
until php artisan migrate --force --no-interaction; do
    if [ "$ATTEMPT" -ge "$MAX_ATTEMPTS" ]; then
        echo "ERROR: Database migration failed after ${MAX_ATTEMPTS} attempts." >&2
        exit 1
    fi
    echo "Waiting for database before retrying migrations (${ATTEMPT}/${MAX_ATTEMPTS})..."
    ATTEMPT=$((ATTEMPT + 1))
    sleep 3
done

# Optional: seed realistic usability-test dataset when users table is empty
if [ "${AUTO_SEED:-false}" = "true" ]; then
    USER_COUNT="$(php -r '
        require "vendor/autoload.php";
        $app = require "bootstrap/app.php";
        $app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
        echo App\Models\User::count();
    ')"
    if [ "${USER_COUNT}" = "0" ]; then
        echo "Seeding initial usability-testing dataset..."
        php artisan db:seed --force --no-interaction
    fi
fi

# Cache config, routes, and views for the injected runtime environment
php artisan config:cache
php artisan route:cache
php artisan view:cache

if [ ! -L public/storage ]; then
    php artisan storage:link || true
fi

# Re-apply ownership after root-run artisan commands (migrate, seed, cache)
chown -R www-data:www-data storage bootstrap/cache

php-fpm -D
exec nginx -g 'daemon off;'
