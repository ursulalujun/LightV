#!/usr/bin/env node

import { boolArg, ensureParent, parseArgs, printJson, withPage } from "./common.mjs";

const args = parseArgs(process.argv.slice(2));
if (!args.url || !args.out) {
  throw new Error("Required arguments: --url URL --out PATH");
}

await ensureParent(args.out);
await withPage(args.url, boolArg(args.headless, true), async (page) => {
  await page.evaluate(() => {
    document.getElementById("__lightv_skill_overlay")?.remove();
    const overlay = document.createElement("div");
    overlay.id = "__lightv_skill_overlay";
    overlay.style.position = "fixed";
    overlay.style.inset = "0";
    overlay.style.pointerEvents = "none";
    overlay.style.zIndex = "2147483647";
    const targets = Array.from(document.querySelectorAll("button, a, input, textarea, [role='button']")).slice(0, 20);
    targets.forEach((el, index) => {
      const rect = el.getBoundingClientRect();
      const box = document.createElement("div");
      box.style.position = "absolute";
      box.style.left = `${rect.left + window.scrollX}px`;
      box.style.top = `${rect.top + window.scrollY}px`;
      box.style.width = `${Math.max(rect.width, 24)}px`;
      box.style.height = `${Math.max(rect.height, 18)}px`;
      box.style.border = "2px solid #ff3b30";
      box.style.background = "rgba(255,59,48,0.06)";
      const badge = document.createElement("span");
      badge.textContent = String(index + 1);
      badge.style.position = "absolute";
      badge.style.left = "0";
      badge.style.top = "0";
      badge.style.transform = "translate(-35%, -35%)";
      badge.style.background = "#ff3b30";
      badge.style.color = "#fff";
      badge.style.padding = "2px 4px";
      badge.style.borderRadius = "999px";
      badge.style.font = "12px/1.2 monospace";
      box.appendChild(badge);
      overlay.appendChild(box);
    });
    document.body.appendChild(overlay);
  });
  await page.screenshot({ path: args.out, fullPage: boolArg(args["full-page"], false) });
  await page.evaluate(() => document.getElementById("__lightv_skill_overlay")?.remove());
});

printJson({
  kind: "browser_screenshot",
  path: args.out,
  annotated: true,
  fullPage: boolArg(args["full-page"], false)
});
