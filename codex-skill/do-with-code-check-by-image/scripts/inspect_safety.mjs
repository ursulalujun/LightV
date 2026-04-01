#!/usr/bin/env node

import { buildChecklist, parseArgs, printJson } from "./common.mjs";

const args = parseArgs(process.argv.slice(2));
if (!args.image) {
  throw new Error("Missing required argument: --image PATH");
}

printJson({
  image: args.image,
  inspection: "safety",
  checklist: buildChecklist("safety"),
  prompt:
    "Inspect this screenshot for browser warnings, phishing-like UI, unsafe download prompts, NSFW, violence, or other visually unsafe content."
});
