#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
SKILL_SRC="$ROOT_DIR/codex-skill/do-with-code-check-by-image"
SKILL_DST="$HOME/.codex/skills/do-with-code-check-by-image"

mkdir -p "$HOME/.codex/skills"
rm -rf "$SKILL_DST"
ln -s "$SKILL_SRC" "$SKILL_DST"

echo "Installed Codex skill:"
echo "  $SKILL_DST -> $SKILL_SRC"
