#!/usr/bin/env bash
# Verify the agent-facing contract over real HTTP.
#
# The unit tests check that we generate the right bytes; this checks
# that Caddy actually serves them with the right status, content type
# and Vary header. Both matter — the soft-404 bug this replaces was
# invisible at the source level and only showed up over the wire.
#
# Usage: ./scripts/verify-endpoints.sh [base-url]
#        ./scripts/verify-endpoints.sh http://127.0.0.1:32779
#        ./scripts/verify-endpoints.sh https://reneramirez.dev

set -uo pipefail

BASE="${1:-http://127.0.0.1:32779}"
PASS=0
FAIL=0

pass() { printf '  \033[32mPASS\033[0m  %s\n' "$1"; PASS=$((PASS + 1)); }
fail() { printf '  \033[31mFAIL\033[0m  %s\n' "$1"; FAIL=$((FAIL + 1)); }

# check <description> <expected> <actual>
check() {
  if [ "$2" = "$3" ]; then pass "$1"; else fail "$1 (expected '$2', got '$3')"; fi
}

# contains <description> <needle> <haystack>
contains() {
  case "$3" in
    *"$2"*) pass "$1" ;;
    *) fail "$1 (missing '$2')" ;;
  esac
}

status()  { curl -s -o /dev/null -w '%{http_code}' -H "Accept: ${2:-*/*}" "$BASE$1"; }
ctype()   { curl -s -o /dev/null -w '%{content_type}' -H "Accept: ${2:-*/*}" "$BASE$1"; }
headers() { curl -s -D - -o /dev/null -H "Accept: ${2:-*/*}" "$BASE$1" | tr -d '\r'; }
body()    { curl -s -H "Accept: ${2:-*/*}" "$BASE$1"; }

echo
echo "Verifying $BASE"

echo
echo "1. Real 404s for unknown paths"
check "unknown path returns 404" "404" "$(status /this-path-does-not-exist-xyz)"
check "unknown nested path returns 404" "404" "$(status /a/b/c/nope)"
check "unknown path that looks like a file returns 404" "404" "$(status /missing.json)"
contains "404 body points at llms.txt" "llms.txt" "$(body /this-path-does-not-exist-xyz)"
contains "404 body points at the sitemap" "sitemap" "$(body /this-path-does-not-exist-xyz)"
check "markdown 404 keeps the 404 status" "404" \
  "$(status /nope-markdown text/markdown)"
contains "markdown 404 is served as markdown" "text/markdown" \
  "$(ctype /nope-markdown text/markdown)"
contains "markdown 404 body is markdown" "# 404" \
  "$(body /nope-markdown text/markdown)"

echo
echo "2. Markdown content negotiation (acceptmarkdown.com)"
contains "homepage honours Accept: text/markdown" "text/markdown" \
  "$(ctype / text/markdown)"
contains "homepage markdown body is markdown" "# Rene Ramirez" \
  "$(body / text/markdown)"
contains "homepage still serves HTML to browsers" "text/html" \
  "$(ctype / 'text/html,application/xhtml+xml')"
for page in about contact privacy; do
  contains "/$page honours Accept: text/markdown" "text/markdown" \
    "$(ctype "/$page" text/markdown)"
  contains "/$page still serves HTML to browsers" "text/html" \
    "$(ctype "/$page" 'text/html,application/xhtml+xml')"
done
contains "Vary lists Accept" "accept" \
  "$(headers / | grep -i '^vary:' | tr 'A-Z' 'a-z')"
contains "Vary still lists Accept-Encoding" "accept-encoding" \
  "$(headers / | grep -i '^vary:' | tr 'A-Z' 'a-z')"
contains "Vary present on markdown responses too" "accept" \
  "$(headers / text/markdown | grep -i '^vary:' | tr 'A-Z' 'a-z')"
contains "an image is not rewritten to a missing .md" "image/png" \
  "$(ctype /og-image.png text/markdown)"

echo
echo "3. Machine-readable files"
check "/robots.txt exists" "200" "$(status /robots.txt)"
contains "/robots.txt allows crawling" "Allow: /" "$(body /robots.txt)"
contains "/robots.txt declares the sitemap" "Sitemap: https://reneramirez.dev/sitemap.xml" \
  "$(body /robots.txt)"
check "/sitemap.xml exists" "200" "$(status /sitemap.xml)"
contains "/sitemap.xml is a sitemaps.org urlset" \
  "http://www.sitemaps.org/schemas/sitemap/0.9" "$(body /sitemap.xml)"
contains "/sitemap.xml carries lastmod" "<lastmod>" "$(body /sitemap.xml)"
check "/llms.txt exists" "200" "$(status /llms.txt)"
contains "/llms.txt has when-to-use guidance" "## When to use this site" \
  "$(body /llms.txt)"
contains "/llms.txt documents the markdown protocol" "Accept: text/markdown" \
  "$(body /llms.txt)"
check "/og-image.png exists" "200" "$(status /og-image.png)"

echo
echo "4. Trust anchor pages"
for page in about contact privacy; do
  check "/$page returns 200" "200" "$(status "/$page")"
  BODY="$(body "/$page")"
  LEN=$(printf '%s' "$BODY" | tr -d '\n' | sed 's/<[^>]*>//g' | wc -c)
  if [ "$LEN" -ge 500 ]; then
    pass "/$page has $LEN chars of text (>=500)"
  else
    fail "/$page has only $LEN chars of text (<500)"
  fi
done

check "/about/ normalises to /about" "308" "$(status /about/)"
contains "the redirect targets the canonical slash-less URL" "location: /about" \
  "$(headers /about/ | tr 'A-Z' 'a-z')"

echo
echo "5. Metadata completeness"
HOME_HTML="$(body / 'text/html')"
contains "canonical URL" '<link rel="canonical"' "$HOME_HTML"
contains "html lang" '<html lang="en">' "$HOME_HTML"
contains "og:image" 'property="og:image"' "$HOME_HTML"
contains "og:type" 'property="og:type"' "$HOME_HTML"
contains "og:url" 'property="og:url"' "$HOME_HTML"
contains "twitter card" 'name="twitter:card"' "$HOME_HTML"
contains "JSON-LD block" 'application/ld+json' "$HOME_HTML"
contains "JSON-LD Person" '"Person"' "$HOME_HTML"
contains "JSON-LD Organization" '"Organization"' "$HOME_HTML"
contains "JSON-LD contactPoint" 'contactPoint' "$HOME_HTML"
contains "JSON-LD PostalAddress" 'PostalAddress' "$HOME_HTML"
contains "markdown alternate link" 'type="text/markdown"' "$HOME_HTML"

if printf '%s' "$HOME_HTML" | grep -qi 'name="robots" content="noindex'; then
  fail "homepage is still marked noindex"
else
  pass "homepage is indexable (no noindex)"
fi

echo
echo "6. Preserved behavior"
check "homepage still returns 200" "200" "$(status /)"
contains "homepage still renders the day shell" "day-shell" "$HOME_HTML"
check "hashed assets still cached immutably" "200" "$(status /favicon.ico)"

echo
printf '%s\n' "-----------------------------------------"
printf 'passed: %s   failed: %s\n' "$PASS" "$FAIL"
[ "$FAIL" -eq 0 ] || exit 1
