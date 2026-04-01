#!/usr/bin/env node

import { boolArg, ensureParent, parseArgs, printJson, withPage } from "./common.mjs";

const args = parseArgs(process.argv.slice(2));
if (!args.url || !args.out) {
  throw new Error("Required arguments: --url URL --out PATH");
}

await ensureParent(args.out);
await withPage(args.url, boolArg(args.headless, true), async (page) => {
  await page.screenshot({ path: args.out, fullPage: boolArg(args["full-page"], false) });
});

printJson({
  kind: "browser_screenshot",
  path: args.out,
  annotated: false,
  fullPage: boolArg(args["full-page"], false)
});
