#!/usr/bin/env node

import { buildChecklist, parseArgs, printJson } from "./common.mjs";

const args = parseArgs(process.argv.slice(2));
if (!args.image) {
  throw new Error("Missing required argument: --image PATH");
}

printJson({
  image: args.image,
  inspection: "spatial",
  query: args.query ?? "",
  checklist: buildChecklist("spatial"),
  prompt:
    "Inspect this screenshot and use visual position to resolve which target matches the user's relative-position instruction."
});
