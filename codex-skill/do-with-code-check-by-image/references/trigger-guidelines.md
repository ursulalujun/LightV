# Trigger Guidelines

Use this file when you need a longer mapping from task context to image checks.

## High-confidence triggers

- Pre-publish preview or final review before a user-visible action
- A click or submit action stalls without meaningful state change
- Suspicious redirect, unknown domain, unexpected download, or interrupted login flow
- Canvas, chart, map, PDF, video, or image-driven page understanding
- Same-label targets with relative-position instructions

## Medium-confidence triggers

- Pages likely to suffer from layout issues after compile or export
- DOM success conditions that have a history of visible-state regressions
- Pages with modal overlays, floating banners, or dense visual composition

## Low-confidence triggers

- Routine navigation with clean structural signals and no visible-risk checkpoint
- Pure text extraction tasks where DOM or CLI output already answers the question

## Recommended visual artifact by need

- Reality check after failure: normal screenshot
- Publish preview: preview screenshot
- Same-label buttons: annotated screenshot
- Real app window issue on macOS: window capture
- Blocked capture path on macOS: Snipaste capture
