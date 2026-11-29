#!/bin/sh
set -eu

cd /app

echo "==> Waiting for MariaDB"
node -e '
const net = require("net");
function attempt(remaining) {
  const socket = net.connect(3306, "mariadb");
  socket.on("connect", () => {
    socket.end();
    process.exit(0);
  });
  socket.on("error", () => {
    socket.destroy();
    if (remaining <= 0) process.exit(1);
    setTimeout(() => attempt(remaining - 1), 2000);
  });
}
attempt(60);
'

echo "==> Migrating the system database"
pnpm run system:migrate:latest

echo "==> Migrating tenant databases"
pnpm run tenants:migrate:latest

echo "==> Watching shared packages"
pnpm --filter @bigcapital/utils dev &
pnpm --filter @bigcapital/sdk-ts dev &

echo "==> Starting the API with reload"
cd /app/packages/server
exec pnpm dev
