#!/usr/bin/env bash
# Sets the correct POOLED Neon URL as SATURN_* env vars on Vercel.
# Requires: vercel CLI logged in (`npx vercel login`)
#
# Usage:
#   chmod +x scripts/setup-vercel-db.sh
#   ./scripts/setup-vercel-db.sh "postgresql://neondb_owner:PASS@ep-xxx-pooler.region.aws.neon.tech/neondb?sslmode=require"
#
# Or export first:
#   export POOLED_URL='postgresql://...'
#   ./scripts/setup-vercel-db.sh

set -euo pipefail

POOLED_URL="${1:-${POOLED_URL:-}}"

if [[ -z "${POOLED_URL}" ]]; then
  echo "Usage: $0 'postgresql://USER:PASS@HOST-pooler..../db?sslmode=require'"
  echo ""
  echo "Get the URL from Neon → Connection string → Pooled connection"
  exit 1
fi

if [[ "${POOLED_URL}" != *"-pooler"* && "${POOLED_URL}" != *"pgbouncer"* ]]; then
  echo "WARNING: URL does not contain '-pooler'. Are you sure this is the pooled URL?"
  read -r -p "Continue anyway? [y/N] " ans
  if [[ "${ans}" != "y" && "${ans}" != "Y" ]]; then
    exit 1
  fi
fi

if [[ "${POOLED_URL}" == *"prisma_migration"* ]]; then
  echo "ERROR: Do not use the prisma_migration role. Use neondb_owner (or your app user)."
  exit 1
fi

# strip channel_binding if present
POOLED_URL="${POOLED_URL//&channel_binding=require/}"
POOLED_URL="${POOLED_URL//?channel_binding=require&/?}"
POOLED_URL="${POOLED_URL//?channel_binding=require/}"

echo "→ Checking vercel CLI..."
if ! command -v vercel >/dev/null 2>&1; then
  echo "Installing vercel CLI via npx (no global install required for commands below)..."
fi

run_vercel() {
  if command -v vercel >/dev/null 2>&1; then
    vercel "$@"
  else
    npx vercel "$@"
  fi
}

echo "→ Linking project (if needed)..."
run_vercel link --yes || true

add_env() {
  local key="$1"
  local value="$2"
  echo "→ Setting ${key} for production, preview, development..."
  # Remove old values if present (ignore errors)
  printf '%s' "${value}" | run_vercel env rm "${key}" production --yes 2>/dev/null || true
  printf '%s' "${value}" | run_vercel env rm "${key}" preview --yes 2>/dev/null || true
  printf '%s' "${value}" | run_vercel env rm "${key}" development --yes 2>/dev/null || true
  # Add for all environments
  printf '%s' "${value}" | run_vercel env add "${key}" production
  printf '%s' "${value}" | run_vercel env add "${key}" preview
  printf '%s' "${value}" | run_vercel env add "${key}" development
}

# Primary vars used by Saturn
add_env "SATURN_POSTGRES_URL" "${POOLED_URL}"
add_env "SATURN_POSTGRES_PRISMA_URL" "${POOLED_URL}"

echo ""
echo "Done."
echo "Next:"
echo "  1) npx vercel --prod   (or Redeploy in the Vercel dashboard)"
echo "  2) Open /login → 'DB Setup einmal ausführen'"
echo "  3) Login: saturn / Jopo23%?06"
