#!/bin/sh
set -e

if [ -d "./prisma/migrations" ] && [ -n "$(ls -A ./prisma/migrations 2>/dev/null)" ]; then
  echo "[nivaro] Running prisma migrate deploy..."
  ./node_modules/.bin/prisma migrate deploy
else
  echo "[nivaro] No migrations directory found — running prisma db push..."
  ./node_modules/.bin/prisma db push --skip-generate
fi

echo "[nivaro] Starting server..."
exec "$@"
