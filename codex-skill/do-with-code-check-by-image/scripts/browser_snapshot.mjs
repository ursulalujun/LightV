#!/usr/bin/env node

import { boolArg, parseArgs, printJson, withPage } from "./common.mjs";

const args = parseArgs(process.argv.slice(2));
const url = args.url;

if (!url) {
  throw new Error("Missing required argument: --url");
}

const payload = await withPage(url, boolArg(args.headless, true), async (page) => {
  return page.evaluate(() => {
    const textExcerpt = document.body.innerText.replace(/\s+/g, " ").trim().slice(0, 2000);
    const actionableRefs = Array.from(
      document.querySelectorAll("a, button, input, textarea, select, [role='button']")
    )
      .slice(0, 40)
      .map((el, index) => ({
        ref: `@e${index + 1}`,
        role: el.getAttribute("role") ?? el.tagName.toLowerCase(),
        name:
          el.getAttribute("aria-label") ??
          el.textContent?.trim() ??
          el.getAttribute("placeholder") ??
          ""
      }));
    return {
      source: "dom",
      textExcerpt,
      actionableRefs
    };
  });
});

printJson(payload);
