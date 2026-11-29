#!/bin/sh
# Configure the running Garage container. The image has no shell, so this
# runs the garage binary with `docker compose exec`.
#
#   sh docker/garage/bootstrap.sh
#   sh docker/garage/bootstrap.sh dev.yml
#   sh docker/garage/bootstrap.sh docker-compose.prod.yml

set -eu

compose_file="${1:-dev.yml}"
zone="${GARAGE_LOCAL_ZONE:-dc1}"
capacity="${GARAGE_CAPACITY:-10G}"
bucket="${S3_BUCKET:-bigcapital}"

g() {
  docker compose -f "$compose_file" exec -T garage /garage "$@"
}

echo "==> Garage status"
status=$(g status)
printf '%s\n' "$status"

node_id=$(printf '%s\n' "$status" | awk '/NO ROLE ASSIGNED/ {print $1; exit}')
if [ -n "$node_id" ]; then
  echo "==> Assigning layout for ${node_id}"
  g layout assign "$node_id" -z "$zone" -c "$capacity"
  g layout apply --version 1
else
  echo "==> A layout is already assigned"
fi

if g key list | grep -qw bigcapital; then
  echo "==> Access key bigcapital already exists"
  echo "S3_SECRET_ACCESS_KEY is only shown when the key is created."
  echo "Existing key id:"
  g key info bigcapital
else
  echo "==> Creating access key bigcapital"
  g key create bigcapital
fi

if g bucket list | grep -qw "$bucket"; then
  echo "==> Bucket ${bucket} already exists"
else
  echo "==> Creating bucket ${bucket}"
  g bucket create "$bucket"
fi

echo "==> Granting bigcapital access to ${bucket}"
g bucket allow --read --write --owner --key bigcapital "$bucket"

echo "==> Put S3_ACCESS_KEY_ID and S3_SECRET_ACCESS_KEY in .env, then recreate the server container."
