#!/bin/sh
set -eu

cd /app

if [ ! -d node_modules/.bin ] || [ pnpm-lock.yaml -nt node_modules/.install-stamp ]; then
  echo "==> Installing dependencies"
  pnpm install --frozen-lockfile
  touch node_modules/.install-stamp
else
  echo "==> Dependencies already installed"
fi

if [ ! -f shared/bigcapital-utils/dist/index.js ] \
  || [ ! -f shared/sdk-ts/dist/index.js ] \
  || [ ! -f shared/pdf-templates/dist/components.umd.js ] \
  || [ ! -f shared/email-components/dist/email-components.umd.js ]; then
  echo "==> Building shared packages"
  pnpm run build:shared
else
  echo "==> Shared packages already built"
fi
