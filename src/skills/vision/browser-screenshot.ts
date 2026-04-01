import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import type { Skill } from "../../core/skill.js";
import type { VisionArtifact } from "../../core/types.js";
import type { BrowserSession } from "../browser/playwright-manager.js";

export interface BrowserScreenshotInput {
  session: BrowserSession;
  outDir?: string;
  label?: string;
  fullPage?: boolean;
  annotated?: boolean;
}

async function ensureDir(outDir: string): Promise<void> {
  await mkdir(outDir, { recursive: true });
}

function buildPath(outDir: string, label: string): string {
  const safe = label.replace(/[^a-zA-Z0-9_-]+/g, "-");
  return join(outDir, `${Date.now()}-${safe}.png`);
}

export const browserScreenshotSkill: Skill<BrowserScreenshotInput, VisionArtifact> = {
  id: "browser.captureScreenshot",
  kind: "vision-capture",
  description: "Capture a browser screenshot for visual verification.",
  async run({ session, outDir = "artifacts/screenshots", label = "browser", fullPage = false }) {
    await ensureDir(outDir);
    const path = buildPath(outDir, label);
    await session.page.screenshot({ path, fullPage });
    return { kind: "browser_screenshot", path, metadata: { fullPage } };
  }
};

export const browserAnnotatedScreenshotSkill: Skill<BrowserScreenshotInput, VisionArtifact> = {
  id: "browser.captureAnnotatedScreenshot",
  kind: "vision-capture",
  description: "Capture a browser screenshot with lightweight DOM overlays to aid spatial disambiguation.",
  async run({ session, outDir = "artifacts/screenshots", label = "annotated-browser", fullPage = false }) {
    await ensureDir(outDir);
    await session.page.evaluate(() => {
      const existing = document.getElementById("__lightv_overlay");
      existing?.remove();
      const overlay = document.createElement("div");
      overlay.id = "__lightv_overlay";
      overlay.style.position = "fixed";
      overlay.style.inset = "0";
      overlay.style.pointerEvents = "none";
      overlay.style.zIndex = "2147483647";

      const targets = Array.from(document.querySelectorAll<HTMLElement>("button, a, input, textarea, [role='button']")).slice(0, 20);
      targets.forEach((el, index) => {
        const rect = el.getBoundingClientRect();
        const box = document.createElement("div");
        box.style.position = "absolute";
        box.style.left = `${rect.left + window.scrollX}px`;
        box.style.top = `${rect.top + window.scrollY}px`;
        box.style.width = `${Math.max(rect.width, 24)}px`;
        box.style.height = `${Math.max(rect.height, 18)}px`;
        box.style.border = "2px solid #ff3b30";
        box.style.boxSizing = "border-box";
        box.style.background = "rgba(255,59,48,0.05)";

        const badge = document.createElement("span");
        badge.textContent = String(index + 1);
        badge.style.position = "absolute";
        badge.style.top = "0";
        badge.style.left = "0";
        badge.style.transform = "translate(-35%, -35%)";
        badge.style.background = "#ff3b30";
        badge.style.color = "#fff";
        badge.style.font = "12px/1.2 monospace";
        badge.style.padding = "2px 4px";
        badge.style.borderRadius = "999px";
        box.appendChild(badge);
        overlay.appendChild(box);
      });
      document.body.appendChild(overlay);
    });
    const path = buildPath(outDir, label);
    await session.page.screenshot({ path, fullPage });
    await session.page.evaluate(() => document.getElementById("__lightv_overlay")?.remove());
    return { kind: "browser_screenshot", path, metadata: { fullPage, annotated: true } };
  }
};

export const browserPreviewCaptureSkill: Skill<BrowserScreenshotInput, VisionArtifact> = {
  id: "browser.capturePreview",
  kind: "vision-capture",
  description: "Capture the current browser preview state before publish or export actions.",
  async run(input) {
    return browserScreenshotSkill.run({
      ...input,
      label: input.label ?? "preview",
      fullPage: input.fullPage ?? true
    });
  }
};
