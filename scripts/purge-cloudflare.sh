#!/usr/bin/env bash
# Purge the Cloudflare edge cache for the agent-facing files.
#
# Why this exists: the origin can be correct while Cloudflare still
# serves a pre-deploy copy. That is exactly what happened on
# 2026-09-08 — /robots.txt stayed a cached soft-404 for hours after the
# fix shipped, because those files had no Cache-Control and Cloudflare
# applied a 4-hour default. Caddy now pins a 300s TTL on them, and this
# script closes the remaining window after a deploy.
#
# Credentials are read from a root-owned env file that is deliberately
# NOT in this repo:
#
#   sudo install -d -m 700 /etc/reneramirez-dev
#   sudo tee /etc/reneramirez-dev/cloudflare.env >/dev/null <<'ENV'
#   CF_API_TOKEN=...   # scope: Zone -> Cache Purge, for reneramirez.dev only
#   CF_ZONE_ID=...     # Cloudflare dashboard -> reneramirez.dev -> Overview
#   ENV
#   sudo chmod 600 /etc/reneramirez-dev/cloudflare.env
#
# Create the token with the *Zone.Cache Purge* template only. It cannot
# read or change DNS, and it cannot touch any other zone.
#
# Usage: sudo ./scripts/purge-cloudflare.sh          # the agent-facing files
#        sudo ./scripts/purge-cloudflare.sh --all    # whole zone

set -euo pipefail

ENV_FILE="${CF_ENV_FILE:-/etc/reneramirez-dev/cloudflare.env}"

if [ ! -r "$ENV_FILE" ]; then
  echo "error: cannot read $ENV_FILE" >&2
  echo "See the header of this script for how to create it." >&2
  exit 1
fi

# shellcheck disable=SC1090
. "$ENV_FILE"

: "${CF_API_TOKEN:?CF_API_TOKEN missing from $ENV_FILE}"
: "${CF_ZONE_ID:?CF_ZONE_ID missing from $ENV_FILE}"

API="https://api.cloudflare.com/client/v4/zones/${CF_ZONE_ID}/purge_cache"

if [ "${1:-}" = "--all" ]; then
  PAYLOAD='{"purge_everything":true}'
  echo "Purging the entire zone…"
else
  PAYLOAD='{"files":[
    "https://reneramirez.dev/",
    "https://reneramirez.dev/robots.txt",
    "https://reneramirez.dev/sitemap.xml",
    "https://reneramirez.dev/llms.txt",
    "https://reneramirez.dev/index.md",
    "https://reneramirez.dev/about",
    "https://reneramirez.dev/about.md",
    "https://reneramirez.dev/contact",
    "https://reneramirez.dev/contact.md",
    "https://reneramirez.dev/privacy",
    "https://reneramirez.dev/privacy.md",
    "https://reneramirez.dev/404.md",
    "https://reneramirez.dev/og-image.png"
  ]}'
  echo "Purging the agent-facing files…"
fi

RESPONSE=$(curl -s -X POST "$API" \
  -H "Authorization: Bearer ${CF_API_TOKEN}" \
  -H "Content-Type: application/json" \
  --data "$PAYLOAD")

if printf '%s' "$RESPONSE" | grep -q '"success":true'; then
  echo "purge accepted"
else
  echo "purge FAILED:" >&2
  printf '%s\n' "$RESPONSE" >&2
  exit 1
fi

# Cloudflare purges asynchronously; give it a moment before checking.
sleep 5
echo
echo "Post-purge check:"
for path in /robots.txt /sitemap.xml /llms.txt; do
  printf '  %-14s ' "$path"
  curl -sI "https://reneramirez.dev${path}" | tr -d '\r' \
    | grep -iE '^(cf-cache-status|last-modified)' | tr '\n' ' '
  echo
done
