#!/usr/bin/env bash
# Checks that the shop's main pages load and show products.
# Usage: scripts/smoke.sh <base-url> [--live]   e.g. scripts/smoke.sh http://localhost:3000
# --live also checks Tag Manager, and warns if member login's return address is missing.
set -u
base="${1:?usage: scripts/smoke.sh <base-url> [--live]}"
fail=0

check() { # path, text the page must contain (may be empty), text it must not contain (optional)
  local path="$1" needle="$2" banned="${3:-}" body status
  body=$(mktemp)
  status=$(curl -sS -m 90 -L -o "$body" -w '%{http_code}' "$base$path") || status=000
  if [ "$status" != 200 ]; then
    echo "FAIL $path: HTTP $status"; fail=1
  # A failed page carries a numbered error digest. Healthy pages mention "digest" too, with no number.
  elif grep -qE 'data-dgst="[0-9]|digest\\*":\\*"[0-9]' "$body"; then
    echo "FAIL $path: server error in page"; fail=1
  elif [ -n "$needle" ] && ! grep -q "$needle" "$body"; then
    echo "FAIL $path: page does not contain '$needle'"; fail=1
  elif [ -n "$banned" ] && grep -q "$banned" "$body"; then
    echo "FAIL $path: page contains '$banned'"; fail=1
  else
    echo "ok   $path"
  fi
  rm -f "$body"
}

check / 'KES '
check /shop 'KES '
check /deals 'KES '
check '/shop?cat=gents-watches' 'KES '
# A name search must show matching products and hide others (names as of Oct 2026). Only product name headings are
# compared: the brand menu names every brand on every shop page.
check '/shop?name=Naviforce' '<h3[^>]*>Naviforce' '<h3[^>]*>Poedagar'
check /cart ''
# Both answer "no" when the server has no Wix key.
check /api/contact '"available":true'
check /api/delivery '"enabled":true'
if [ "${2:-}" = "--live" ]; then
  check / 'GTM-WKVRTH9Q'
  # A warning, not a failure: without the return address members sign in by the older method (AuthForm.tsx).
  if ! curl -sS -m 90 -L "$base/api/login-check" | grep -q '"redirectLogin":true'; then
    echo "::warning::Login return address missing in the Wix OAuth app. See docs/branching.md, Releasing."
  fi
fi
exit $fail
