#!/usr/bin/env node

import { buildChecklist, parseArgs, printJson } from "./common.mjs";

const args = parseArgs(process.argv.slice(2));
if (!args.image) {
  throw new Error("Missing required argument: --image PATH");
}

printJson({
  image: args.image,
  inspection: "cross_modal",
  domSummary: args["dom-summary"] ?? "",
  checklist: buildChecklist("cross_modal"),
  prompt:
    "Compare this screenshot with the provided DOM summary and identify visible-state inconsistencies, preview/editor mismatches, or visual defects hidden by structural success."
});
