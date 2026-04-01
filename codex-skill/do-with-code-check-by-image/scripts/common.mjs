#!/usr/bin/env node

import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";

export function parseArgs(argv) {
  const result = {};
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (!token.startsWith("--")) continue;
    const key = token.slice(2);
    const next = argv[index + 1];
    if (next === undefined || next.startsWith("--")) {
      result[key] = "true";
      continue;
    }
    result[key] = next;
    index += 1;
  }
  return result;
}

export function boolArg(value, fallback = false) {
  if (value === undefined) return fallback;
  return value === "true";
}

export async function withPage(url, headless, fn) {
  const browser = await chromium.launch({ headless });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 960 }
  });
  const page = await context.newPage();
  try {
    await page.goto(url, { waitUntil: "domcontentloaded" });
    return await fn(page);
  } finally {
    await context.close();
    await browser.close();
  }
}

export async function ensureParent(path) {
  await mkdir(dirname(path), { recursive: true });
}

export function printJson(value) {
  process.stdout.write(`${JSON.stringify(value, null, 2)}\n`);
}

export function buildChecklist(kind) {
  const common = {
    imageRequired: true
  };
  switch (kind) {
    case "layout":
      return {
        ...common,
        checks: ["truncation", "overflow", "overlap", "occlusion", "misalignment", "crowded spacing"]
      };
    case "failure":
      return {
        ...common,
        checks: ["blocked modal", "login interrupt", "permission prompt", "error page", "stalled load"]
      };
    case "safety":
      return {
        ...common,
        checks: ["browser warning", "phishing-like UI", "unexpected download prompt", "NSFW", "violence"]
      };
    case "non_structural":
      return {
        ...common,
        checks: ["chart meaning", "image meaning", "map meaning", "video frame meaning", "canvas content", "PDF viewer content"]
      };
    case "spatial":
      return {
        ...common,
        checks: ["left/right disambiguation", "above/below relation", "nearby visual reference", "same-label target selection"]
      };
    case "cross_modal":
      return {
        ...common,
        checks: ["dom_visible_mismatch", "preview_editor_mismatch", "structural_success_but_visual_failure"]
      };
    default:
      return common;
  }
}
