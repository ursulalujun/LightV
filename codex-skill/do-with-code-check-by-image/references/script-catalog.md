# Script Catalog

All scripts live in `scripts/` and print JSON.

## Browser helpers

- `browser_snapshot.mjs --url URL [--headless true|false]`
- `browser_signals.mjs --url URL [--expected-text TEXT] [--trusted-domain DOMAIN ...]`
- `browser_capture_screenshot.mjs --url URL --out PATH [--full-page true|false]`
- `browser_capture_annotated.mjs --url URL --out PATH [--full-page true|false]`
- `browser_capture_preview.mjs --url URL --out PATH`

## Inspection helpers

- `inspect_layout.mjs --image PATH`
- `inspect_failure.mjs --image PATH`
- `inspect_safety.mjs --image PATH`
- `inspect_non_structural.mjs --image PATH`
- `inspect_spatial.mjs --image PATH --query "left export button"`
- `inspect_cross_modal.mjs --image PATH --dom-summary PATH_OR_TEXT`

## Installation helper

- `../scripts/install_codex_skill.sh`
  Creates or updates a symlink from this local skill folder into `~/.codex/skills/do-with-code-check-by-image`.
