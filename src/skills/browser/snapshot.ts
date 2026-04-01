import type { Skill } from "../../core/skill.js";
import type { SnapshotSummary } from "../../core/types.js";
import type { BrowserSession } from "./playwright-manager.js";

export interface BrowserSnapshotInput {
  session: BrowserSession;
}

function collapseWhitespace(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

export const browserSnapshotSkill: Skill<BrowserSnapshotInput, SnapshotSummary> = {
  id: "browser.snapshot",
  kind: "code",
  description: "Capture a structure-first summary of the current page using DOM and accessibility-friendly selectors.",
  async run({ session }) {
    const [textExcerpt, actionableRefs] = await Promise.all([
      session.page.locator("body").innerText().then((text) => collapseWhitespace(text).slice(0, 2000)),
      session.page.evaluate(() => {
        const selectors = Array.from(
          document.querySelectorAll<HTMLElement>("a, button, input, textarea, select, [role='button']")
        );
        return selectors.slice(0, 40).map((el, index) => ({
          ref: `@e${index + 1}`,
          role: el.getAttribute("role") ?? el.tagName.toLowerCase(),
          name:
            el.getAttribute("aria-label") ??
            el.textContent?.trim() ??
            el.getAttribute("placeholder") ??
            ""
        }));
      })
    ]);

    return {
      source: "dom",
      textExcerpt,
      actionableRefs
    };
  }
};
