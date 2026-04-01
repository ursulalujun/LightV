#!/usr/bin/env node

import { buildChecklist, parseArgs, printJson } from "./common.mjs";

const args = parseArgs(process.argv.slice(2));
if (!args.image) {
  throw new Error("Missing required argument: --image PATH");
}

printJson({
  image: args.image,
  inspection: "failure",
  checklist: buildChecklist("failure"),
  prompt:
    "Inspect this screenshot for blocked flows, popups, permission prompts, login interruptions, hidden overlays, or obvious error pages."
});
