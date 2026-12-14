#!/bin/sh
set -e

if [ "$NODE_ENV" = 'development' ]; then
    pnpm db:generate && pnpm db:migrate
    pnpm pnpm data:migrate src/migrations/data/00.test-data.ts
    pnpm watch
else
    echo "TO BE WORKED ON"
    exit 1
fi
