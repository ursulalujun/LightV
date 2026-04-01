#!/usr/bin/env node

import { buildChecklist, parseArgs, printJson } from "./common.mjs";

const args = parseArgs(process.argv.slice(2));
if (!args.image) {
  throw new Error("Missing required argument: --image PATH");
}

printJson({
  image: args.image,
  inspection: "layout",
  checklist: buildChecklist("layout"),
  prompt:
    "Inspect this screenshot for truncation, overflow, overlap, occlusion, misalignment, or crowded spacing. Return concrete visible issues only."
});
