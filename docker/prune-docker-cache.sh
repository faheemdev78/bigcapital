#!/bin/sh
# Free Docker build cache on this dev server.
# Does not remove volumes, so MariaDB, Redis, Garage, and ClickHouse data stay.
#
# Usage:
#   ./docker/prune-docker-cache.sh
#   ./docker/prune-docker-cache.sh --images
#
# --images also deletes images that no container is using. The next
# `docker compose up --build` will download those again.

set -eu

remove_images=0
if [ "${1:-}" = "--images" ]; then
  remove_images=1
elif [ "${1:-}" != "" ]; then
  echo "Usage: $0 [--images]" >&2
  exit 1
fi

echo "==> Disk and Docker usage before"
df -h /
docker system df

echo "==> Removing Docker build cache"
docker builder prune -af

echo "==> Removing dangling images"
docker image prune -f

if [ "$remove_images" -eq 1 ]; then
  echo "==> Removing images not used by a container"
  docker image prune -a -f
fi

echo "==> Disk and Docker usage after"
df -h /
docker system df

echo "==> Volumes were not touched."
