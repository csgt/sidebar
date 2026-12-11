#!/usr/bin/env bash
set -euo pipefail

# Parse the entire script before any command can publish a package.
bash -n -- "$0"

IMAGE_TAG="npm-publish-tmp:$(date +%s)-$$"
ACCESS="${ACCESS:-public}"
DRY_RUN="${DRY_RUN:-0}"

if [[ $# -eq 1 && "$1" == "--dry-run" ]]; then
  DRY_RUN=1
elif [[ $# -ne 0 ]]; then
  printf 'Usage: %s [--dry-run]\n' "$0" >&2
  exit 2
fi

cleanup() {
  docker rmi -f "$IMAGE_TAG" >/dev/null 2>&1 || true
}
trap cleanup EXIT

docker build --no-cache -t "$IMAGE_TAG" -f - . <<'EOF'
FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build --if-present
EOF

PUBLISH_ARGS=(--access "$ACCESS" --userconfig /tmp/.npmrc)
if [[ "$DRY_RUN" == "1" ]]; then
  PUBLISH_ARGS+=(--dry-run)
fi

DOCKER_FLAGS=(--rm -e HOME=/tmp -e NPM_CONFIG_CACHE=/tmp/.npm -e "DRY_RUN=$DRY_RUN")
if [[ "$DRY_RUN" != "1" ]]; then
  if [[ -n "${NPM_TOKEN:-}" ]]; then
    DOCKER_FLAGS+=(-e NPM_TOKEN)
  else
    DOCKER_FLAGS+=(-it)
  fi
fi

docker run "${DOCKER_FLAGS[@]}" \
  "$IMAGE_TAG" \
  sh -eu -c '
    if [ "$DRY_RUN" != "1" ]; then
      if [ -n "${NPM_TOKEN:-}" ]; then
        umask 077
        printf "%s\n" "//registry.npmjs.org/:_authToken=\${NPM_TOKEN}" > /tmp/.npmrc
      else
        npm login --userconfig /tmp/.npmrc
      fi
    fi
    npm publish "$@"
  ' sh "${PUBLISH_ARGS[@]}"
