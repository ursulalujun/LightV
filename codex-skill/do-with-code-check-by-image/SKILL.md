---
name: do-with-code-check-by-image
description: Use this skill when an agent should prefer browser DOM, snapshots, CLI, or other code-first interaction paths, and escalate to visual inspection only when screenshots or real-window captures are likely to improve reliability, safety, or output quality. This skill is especially relevant for browser automation, publish/preview flows, failure recovery, suspicious navigation, layout verification, canvas/chart/PDF understanding, spatial disambiguation, and DOM-visible consistency checks.
---

# Do with code, check by Image

Use code-first interaction by default.

- Prefer DOM, browser snapshot, browser state, CLI output, accessibility trees, and other structural signals first.
- Do not look at screenshots on every step.
- Escalate to screenshots only when structural signals are insufficient, risky, or likely to miss visible-state failures.

## Core policy

1. Try to finish the task with code and structural state first.
2. Keep checking whether the current step falls into one of the visual-trigger categories below.
3. If yes, capture the smallest useful visual artifact and inspect it before continuing.
4. After a visual check, return to the code-first path when possible.

## Trigger categories

### Failure Recovery

Trigger a visual check when:

- a click or submit action shows no useful progress for several seconds
- navigation or loading fails
- a popup, login page, permission prompt, or modal interrupts the flow
- the DOM appears correct but the visible UI may still be blocked, hidden, or inconsistent

### Visual Quality Verification

Trigger a visual check when:

- a publish flow reaches preview or pre-publish review
- Markdown, HTML, or PDF output has just been compiled and should be checked
- truncation, overflow, overlap, occlusion, or misalignment are plausible risks

### Safety and Trust Inspection

Trigger a visual check when:

- a navigation step lands on an unknown or suspicious domain
- an action triggers an unexpected redirect chain
- a download starts unexpectedly
- a login or permission flow interrupts a previously trusted page
- you need to confirm whether the visible page contains phishing-like UI, NSFW, violence, or other unsafe content

Do not wait to "already see a browser warning". Use structural signals such as suspicious navigation, redirects, downloads, or interrupts to decide when to capture a screenshot.

### Non-Structural Content Understanding

Trigger a visual check when the page meaning depends on:

- images
- charts
- maps
- video frames
- canvas
- PDF viewers
- complex SVG-heavy rendering

### Spatial Disambiguation

Trigger a visual check when:

- multiple candidate elements share the same or similar labels
- the user refers to elements by relative position such as "the left one" or "the button above the chart"

### Cross-Modal Consistency Check

Trigger a visual check when:

- the DOM says success, but a visible-state bug is plausible
- the preview page may differ from the editor page
- a structural success condition could still hide a visual defect

## Artifact selection

Capture the smallest artifact that answers the question:

- Use a normal browser screenshot for general reality checks.
- Use an annotated browser screenshot for spatial disambiguation.
- Use a preview screenshot for publish or export review.
- Use a macOS window capture when browser-only screenshots are insufficient or the task involves a real app window.
- Use Snipaste capture on macOS only when you specifically need a real window image and normal capture paths are blocked or unreliable.

## Helper scripts

If a helper script would save time or make the work more reliable, use the scripts in `scripts/`.

Use these first:

- `scripts/browser_snapshot.mjs`
- `scripts/browser_signals.mjs`
- `scripts/browser_capture_screenshot.mjs`
- `scripts/browser_capture_annotated.mjs`
- `scripts/browser_capture_preview.mjs`

Use these when inspecting captured artifacts:

- `scripts/inspect_layout.mjs`
- `scripts/inspect_failure.mjs`
- `scripts/inspect_safety.mjs`
- `scripts/inspect_non_structural.mjs`
- `scripts/inspect_spatial.mjs`
- `scripts/inspect_cross_modal.mjs`

Read `references/script-catalog.md` if you need argument details.
Read `references/trigger-guidelines.md` if you want the longer mapping from task state to visual checks.

## Workflow guidance

- When the task is a browser task, start from code-first helpers before considering screenshots.
- When the task reaches a risky or high-value checkpoint, capture a screenshot and inspect it.
- When a screenshot is captured, explain what you are checking and why.
- Keep the screenshot count low; prefer one deliberate screenshot to many routine ones.
- After a visual check, continue execution through code when possible.

## Reporting

When you use a visual check, state:

- why you triggered it
- which artifact you captured
- what you were checking
- whether the screenshot changed your next action
