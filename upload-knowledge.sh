#!/usr/bin/env bash
# Uploader alle knowledge/*.md til chatbottens vidensbase via doc-ingestor.
# Kør EFTER at AI-API-nøglen er tastet ind i admin-dashboardet (embeddings
# kræver nøglen). Skal køres igen efter hver test-customer.sh --fresh.
set -euo pipefail

FUNCTIONS_URL="${FUNCTIONS_URL:-https://local.functions.local.nhost.run/v1}"
ADMIN_SECRET="${HASURA_GRAPHQL_ADMIN_SECRET:-nhost-admin-secret}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

CUSTOMER_ID=$(curl -sk "$FUNCTIONS_URL/health" | grep -oP '"id":"[0-9a-f-]{36}"' | head -1 | grep -oP '[0-9a-f-]{36}')
if [[ -z "$CUSTOMER_ID" ]]; then
  echo "Fejl: kunne ikke hente customer-id fra $FUNCTIONS_URL/health — kører testsystemet?" >&2
  exit 1
fi
echo "Customer: $CUSTOMER_ID"

for file in "$SCRIPT_DIR"/knowledge/*.md; do
  name=$(basename "$file")
  payload=$(python3 - "$file" "$CUSTOMER_ID" "$name" <<'EOF'
import json, sys
path, customer_id, name = sys.argv[1:4]
with open(path, encoding="utf-8") as f:
    content = f.read()
print(json.dumps({"customerId": customer_id, "sourceDocument": name, "content": content}))
EOF
)
  status=$(curl -sk -o /tmp/ingest-response.json -w '%{http_code}' \
    -X POST "$FUNCTIONS_URL/ai-core/doc-ingestor" \
    -H "Content-Type: application/json" \
    -H "x-hasura-admin-secret: $ADMIN_SECRET" \
    -d "$payload")
  if [[ "$status" == "200" ]]; then
    echo "✓ $name"
  else
    echo "✗ $name (HTTP $status): $(cat /tmp/ingest-response.json)" >&2
  fi
done
