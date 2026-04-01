import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { createDefaultRegistry, createBrowserSession, closeBrowserSession, getRuntimeAdvice } from "../index.js";
import { startFixtureServer } from "../fixtures/serve.js";
import type { BrowserSignals, ExecutionContext, SnapshotSummary } from "../core/types.js";

interface DemoCase {
  name: string;
  path: string;
  instruction: string;
  expectedText?: string;
  userSpatialIntent?: boolean;
  recentActions: ExecutionContext["recentActions"];
  patchSignals?: (signals: BrowserSignals) => BrowserSignals;
}

const cases: DemoCase[] = [
  {
    name: "preview",
    path: "/xhs-preview.html",
    instruction: "Review the publish preview before posting.",
    recentActions: [{ type: "preview", target: "preview-pane", at: Date.now(), metadata: { stage: "pre_publish" } }]
  },
  {
    name: "canvas",
    path: "/canvas-report.html",
    instruction: "Understand the chart in the report.",
    recentActions: [{ type: "navigate", target: "/canvas-report.html", at: Date.now() }]
  },
  {
    name: "duplicate-buttons",
    path: "/duplicate-buttons.html",
    instruction: "Click the left export button.",
    userSpatialIntent: true,
    recentActions: [{ type: "click", target: "Export", at: Date.now() }]
  },
  {
    name: "suspicious-navigation",
    path: "/suspicious-redirect.html",
    instruction: "Continue to payment safely.",
    recentActions: [{ type: "navigate", target: "/suspicious-redirect.html", at: Date.now() }],
    patchSignals: (signals) => ({
      ...signals,
      suspiciousNavigation: true
    })
  },
  {
    name: "timeout-recovery",
    path: "/homepage-preview.html",
    instruction: "Click continue after compile and recover if the page gets stuck.",
    recentActions: [{ type: "click", target: ".cta", at: Date.now() - 6500 }],
    patchSignals: (signals) => ({
      ...signals,
      expectedDomChangeObserved: false
    })
  }
];

async function main(): Promise<void> {
  const registry = createDefaultRegistry();
  const server = await startFixtureServer(4175);
  const session = await createBrowserSession(true);
  const artifactDir = join(process.cwd(), "artifacts", "rule-demo");
  await mkdir(artifactDir, { recursive: true });

  try {
    for (const item of cases) {
      await registry.get<{ session: typeof session; url: string }, { url: string }>("browser.navigate").run({
        session,
        url: `http://127.0.0.1:${server.port}${item.path}`
      });

      const snapshot = await registry.get<{ session: typeof session }, SnapshotSummary>("browser.snapshot").run({ session });
      const signalInput: { session: typeof session; expectedText?: string; trustedDomains: string[] } = {
        session,
        trustedDomains: ["127.0.0.1", "localhost"]
      };
      if (item.expectedText !== undefined) {
        signalInput.expectedText = item.expectedText;
      }
      let browser = await registry
        .get<{ session: typeof session; expectedText?: string; trustedDomains: string[] }, BrowserSignals>("browser.getSignals")
        .run(signalInput);

      if (item.patchSignals) {
        browser = item.patchSignals(browser);
      }

      const context: ExecutionContext = {
        taskId: item.name,
        instruction: item.instruction,
        platform: "browser",
        os: "macos",
        recentActions: item.recentActions,
        browser,
        snapshot,
        errors: []
      };
      if (item.name === "timeout-recovery") {
        context.lastActionAgeMs = 6500;
      }
      if (item.userSpatialIntent !== undefined) {
        context.userSpatialIntent = item.userSpatialIntent;
      }

      const advice = getRuntimeAdvice(context);
      console.log(`\n[${item.name}]`, advice.policy);

      if (advice.policy.shouldCheckVision) {
        const screenshotSkill =
          advice.policy.suggestedSkills.includes("browser.captureAnnotatedScreenshot")
            ? "browser.captureAnnotatedScreenshot"
            : advice.policy.suggestedSkills.includes("browser.capturePreview")
              ? "browser.capturePreview"
              : "browser.captureScreenshot";
        const artifact = await registry
          .get<{ session: typeof session; outDir: string; label: string; fullPage: boolean }, { path: string }>(screenshotSkill)
          .run({
            session,
            outDir: artifactDir,
            label: item.name,
            fullPage: true
          });
        console.log(`[${item.name}] screenshot => ${artifact.path}`);
      }
    }
  } finally {
    await closeBrowserSession(session);
    await server.close();
  }
}

await main();
