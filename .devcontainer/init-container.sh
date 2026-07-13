#!/usr/bin/env bash
set -euo pipefail

# Generic container setup — Claude Code CLI + bypassPermissions.
# Don't add project-specific logic here; use project-setup.sh instead.

if ! command -v claude &>/dev/null; then
  curl -fsSL https://claude.ai/install.sh | bash
fi

mkdir -p ~/.claude
if [ ! -f ~/.claude/settings.json ]; then
  echo '{ "permissions": { "defaultMode": "bypassPermissions" } }' > ~/.claude/settings.json
fi

if [ -f "$(dirname "$0")/project-setup.sh" ]; then
  bash "$(dirname "$0")/project-setup.sh"
fi
