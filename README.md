# LightV

LightV is a browser-first computer-use SDK for agents that prefer structural interaction paths such as DOM snapshots, browser automation, and CLI tools, while escalating to visual inspection only when the task context suggests that screenshots or other visual feedback will improve task quality.

The repository now has two layers:

- a browser-first SDK and demo layer in `src/`
- an Anthropic/Codex-style local skill in `codex-skill/do-with-code-check-by-image/`

The SDK is still useful as a reference implementation and helper layer. The skill is the preferred top-level packaging when you want a long-term-memory style agent behavior. The project provides:

- code-first interaction skills
- vision capture and inspection skills
- a policy engine that recommends when visual checks are worth invoking
- runnable demos that exercise real browser tasks

## Why LightV

Many computer-use agents overuse screenshots. LightV encourages a different default:

1. Use DOM, browser state, automation signals, and CLI output first.
2. Trigger visual checks only when structural signals are insufficient or risky.
3. Return explicit recommendations so the agent stays in control.

## Trigger Categories

LightV ships policy modules for the following visual-trigger categories:

- Failure Recovery
- Visual Quality Verification
- Safety and Trust Inspection
- Non-Structural Content Understanding
- Spatial Disambiguation
- Cross-Modal Consistency Check

## Repository Layout

```text
src/
  core/          Shared types, registry, runtime, policy engine
  policies/      Trigger rules for visual escalation
  skills/
    browser/     Playwright-backed browser skills
    vision/      Screenshot capture and inspection skills
    desktop/     Reserved desktop interfaces
  demos/         Runnable demo flows
  fixtures/      Local HTML fixtures for reliable testing
examples/        Integration examples for external agents
tests/           Policy and fixture validation tests
```

## Quick Start

```bash
npm install
npm run build
npm run demo:homepage
npm run demo:rules
npm run install:codex-skill
```

To run the Xiaohongshu draft/publish demo safely in dry-run mode:

```bash
npm run demo:xhs -- --dry-run
```

To run the browser rule suite against local fixture pages:

```bash
npm run demo:rules
```

To install the local Codex skill as a symlink into `~/.codex/skills`:

```bash
npm run install:codex-skill
```

The installed skill directory will point to:

- [do-with-code-check-by-image](/Users/ursula/Documents/Playground/LightV/codex-skill/do-with-code-check-by-image)

## Current Scope

Version 1 is browser-first and optimized for macOS local testing:

- real browser DOM interaction via Playwright
- browser screenshots and annotated screenshots
- macOS window and fullscreen screenshot adapters
- optional Snipaste-backed capture on macOS
- local fixture pages that intentionally trigger visual-check rules

Desktop automation interfaces for Linux and Windows are defined but intentionally lightweight in this first version.

## Skill Packaging

The local skill lives here:

- [SKILL.md](/Users/ursula/Documents/Playground/LightV/codex-skill/do-with-code-check-by-image/SKILL.md)
- [openai.yaml](/Users/ursula/Documents/Playground/LightV/codex-skill/do-with-code-check-by-image/agents/openai.yaml)
- [script catalog](/Users/ursula/Documents/Playground/LightV/codex-skill/do-with-code-check-by-image/references/script-catalog.md)

The top-level strategy phrase is:

- `Do with code, check by Image`

## Integration Model

LightV can be used in two ways:

- as an in-process SDK from a planner/agent runtime such as OpenClaw
- as a reference layer for wrapping the same skills into MCP or tool-calling surfaces

See [`examples/openclaw-adapter.ts`](./examples/openclaw-adapter.ts) for a minimal adapter sketch.

## Safety Note

LightV recommends security-focused visual checks on suspicious navigation events such as:

- cross-domain redirects to unknown sites
- downloads triggered unexpectedly
- login or permission interrupts
- pages likely to contain browser warnings or phishing-like UI

It does not assume that browser warnings are visible before a screenshot exists.
