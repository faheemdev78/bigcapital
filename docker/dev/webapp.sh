#!/bin/sh
set -eu

cd /app

echo "==> Starting the web app with reload"
exec pnpm --filter @bigcapital/webapp dev
