#!/usr/bin/env bash
set -euo pipefail

# Project-specific setup for unisoftai (static HTML/CSS/JS, no build step).
# Nothing to install — Python 3's built-in http.server is enough:
#   python3 -m http.server 8080 --directory /workspaces/unisoftai
