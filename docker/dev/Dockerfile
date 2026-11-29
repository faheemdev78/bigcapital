FROM node:22-alpine

# Alpine matches the API image. Debian apt in node:22-bookworm failed here
# with "At least one invalid signature was encountered".
RUN apk add --no-cache python3 build-base git ca-certificates

RUN npm install -g pnpm@9.0.5

WORKDIR /app

ENV HUSKY=0 \
    CI=true \
    PYTHON=/usr/bin/python3
