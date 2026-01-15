#!/bin/bash
set -e

# Always sync app code to volume (preserving storage data)
echo "Syncing application code to volume..."
# Copy all except storage (to preserve uploaded files and logs)
rsync -av --exclude='storage/app/public/*' --exclude='storage/logs/*' /app/ /var/www/ || cp -r /app/* /var/www/

chown -R www-data:www-data /var/www
chmod -R 775 /var/www/storage
chmod -R 775 /var/www/bootstrap/cache

# Run migrations if DB is ready
cd /var/www
php artisan migrate --force || echo "Migration failed or already up to date"
php artisan config:cache || true
php artisan route:cache || true

# Start PHP-FPM
exec php-fpm
