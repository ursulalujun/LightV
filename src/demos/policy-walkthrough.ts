import { getRuntimeAdvice } from "../core/runtime.js";
import type { ExecutionContext } from "../core/types.js";

const cases: ExecutionContext[] = [
  {
    taskId: "failure-timeout",
    instruction: "Click continue and finish the flow.",
    platform: "browser",
    os: "macos",
    recentActions: [{ type: "click", target: "button:Continue", at: Date.now() - 7000 }],
    browser: {
      expectedDomChangeObserved: false
    },
    errors: [],
    lastActionAgeMs: 7000
  },
  {
    taskId: "canvas-report",
    instruction: "Understand the report chart.",
    platform: "browser",
    os: "macos",
    recentActions: [{ type: "navigate", target: "/canvas-report.html", at: Date.now() }],
    browser: {
      containsCanvas: true
    },
    errors: []
  }
];

for (const testCase of cases) {
  console.log(testCase.taskId, getRuntimeAdvice(testCase));
}
