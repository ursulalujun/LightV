#!/usr/bin/env node

import { buildChecklist, parseArgs, printJson } from "./common.mjs";

const args = parseArgs(process.argv.slice(2));
if (!args.image) {
  throw new Error("Missing required argument: --image PATH");
}

printJson({
  image: args.image,
  inspection: "non_structural",
  checklist: buildChecklist("non_structural"),
  prompt:
    "Inspect this screenshot for meaning carried by charts, images, maps, video frames, canvas, or PDF viewer content that DOM cannot recover reliably."
});
