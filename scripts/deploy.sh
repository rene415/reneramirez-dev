#!/usr/bin/env bash
# Deploy reneramirez.dev, end to end.
#
# Two things about this stack are easy to get wrong by hand, and this
# script exists so they cannot be:
#
# 1. The compose project name. The live stack is "reneramirezdev-site".
#    Running plain `docker compose up -d` from this directory creates a
#    SECOND project instead, which then fights the running container
#    for port 32779.
#
# 2. The Portainer snapshot. This stack was created through Portainer,
#    which keeps its own copy of the source under
#    /var/lib/docker/volumes/portainer_data/_data/compose/<id>/ and
#    builds from THAT, not from this directory. Left alone it goes
#    stale, and someone pressing "Redeploy" in the Portainer UI silently
#    reverts the site to whatever that copy holds. On 2026-09-08 it was
#    two months behind. Every deploy re-syncs it from git.
#
# Usage: ./scripts/deploy.sh [--no-tests] [--purge]

set -euo pipefail

PROJECT="reneramirezdev-site"
SNAPSHOT="/var/lib/docker/volumes/portainer_data/_data/compose/24"
ORIGIN="http://127.0.0.1:32779"
REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

RUN_TESTS=1
PURGE=0
for arg in "$@"; do
  case "$arg" in
    --no-tests) RUN_TESTS=0 ;;
    --purge)    PURGE=1 ;;
    *) echo "unknown option: $arg" >&2; exit 2 ;;
  esac
done

cd "$REPO"

step() { printf '\n\033[1m== %s\033[0m\n' "$1"; }

if [ -n "$(git status --porcelain)" ]; then
  echo "warning: working tree is dirty — deploying uncommitted changes" >&2
  git status --short >&2
fi

if [ "$RUN_TESTS" -eq 1 ]; then
  step "Unit tests"
  # No node on this host by design; the build image supplies it.
  sudo docker run --rm -v "$REPO:/app" -w /app node:22-alpine \
    sh -c 'npm install --no-audit --no-fund --silent && npx vitest run'
fi

step "Build and deploy (project: $PROJECT)"
sudo docker compose -p "$PROJECT" up -d --build

step "Wait for health"
for _ in $(seq 1 30); do
  if curl -fsS -o /dev/null "$ORIGIN/"; then break; fi
  sleep 2
done

step "Verify origin"
bash "$REPO/scripts/verify-endpoints.sh" "$ORIGIN"

step "Sync Portainer snapshot"
if sudo test -d "$SNAPSHOT"; then
  TMP=$(mktemp -d)
  git archive --format=tar HEAD | tar -x -C "$TMP"
  sudo find "$SNAPSHOT" -mindepth 1 -delete
  sudo cp -a "$TMP/." "$SNAPSHOT/"
  sudo chown -R root:root "$SNAPSHOT"
  rm -rf "$TMP"
  echo "snapshot re-synced from $(git rev-parse --short HEAD)"
else
  echo "snapshot dir not found at $SNAPSHOT — skipping" >&2
fi

if [ "$PURGE" -eq 1 ]; then
  step "Purge Cloudflare cache"
  sudo "$REPO/scripts/purge-cloudflare.sh"
fi

step "Done"
echo "Deployed $(git rev-parse --short HEAD) to $PROJECT."
echo "Public check: bash scripts/verify-endpoints.sh https://reneramirez.dev"
