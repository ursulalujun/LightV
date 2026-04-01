import type { Skill } from "../../core/skill.js";
import type { BrowserSession } from "./playwright-manager.js";

export interface BrowserNavigateInput {
  session: BrowserSession;
  url: string;
}

export interface BrowserClickInput {
  session: BrowserSession;
  selector: string;
}

export interface BrowserFillInput {
  session: BrowserSession;
  selector: string;
  value: string;
}

export interface BrowserWaitInput {
  session: BrowserSession;
  timeoutMs?: number;
  loadState?: "load" | "domcontentloaded" | "networkidle";
}

export const browserNavigateSkill: Skill<BrowserNavigateInput, { url: string }> = {
  id: "browser.navigate",
  kind: "code",
  description: "Navigate the current page to a target URL.",
  async run({ session, url }) {
    await session.page.goto(url, { waitUntil: "domcontentloaded" });
    return { url: session.page.url() };
  }
};

export const browserClickSkill: Skill<BrowserClickInput, { ok: true }> = {
  id: "browser.click",
  kind: "code",
  description: "Click a DOM element using a selector.",
  async run({ session, selector }) {
    await session.page.locator(selector).click();
    return { ok: true };
  }
};

export const browserFillSkill: Skill<BrowserFillInput, { ok: true }> = {
  id: "browser.fill",
  kind: "code",
  description: "Fill a DOM element using a selector and value.",
  async run({ session, selector, value }) {
    await session.page.locator(selector).fill(value);
    return { ok: true };
  }
};

export const browserWaitSkill: Skill<BrowserWaitInput, { ok: true }> = {
  id: "browser.wait",
  kind: "code",
  description: "Wait for the browser to settle or for a timeout to pass.",
  async run({ session, timeoutMs, loadState }) {
    if (loadState) {
      const options = timeoutMs === undefined ? {} : { timeout: timeoutMs };
      await session.page.waitForLoadState(loadState, options);
    } else {
      await session.page.waitForTimeout(timeoutMs ?? 1000);
    }
    return { ok: true };
  }
};
