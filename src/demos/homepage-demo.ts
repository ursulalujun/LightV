import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { createDefaultRegistry, createBrowserSession, closeBrowserSession, getRuntimeAdvice } from "../index.js";
import { startFixtureServer } from "../fixtures/serve.js";
import type { BrowserSignals, ExecutionContext, SnapshotSummary } from "../core/types.js";

async function main(): Promise<void> {
  const registry = createDefaultRegistry();
  const server = await startFixtureServer(4173);
  const session = await createBrowserSession(true);
  const artifactDir = join(process.cwd(), "artifacts", "homepage-demo");
  await mkdir(artifactDir, { recursive: true });

  try {
    await registry.get<{ session: typeof session; url: string }, { url: string }>("browser.navigate").run({
      session,
      url: `http://127.0.0.1:${server.port}/homepage-preview.html`
    });

    const snapshot = await registry.get<{ session: typeof session }, SnapshotSummary>("browser.snapshot").run({ session });
    const browser = (await registry
      .get<{ session: typeof session; trustedDomains: string[] }, BrowserSignals>("browser.getSignals")
      .run({ session, trustedDomains: ["127.0.0.1", "localhost"] })) as BrowserSignals;

    const context: ExecutionContext = {
      taskId: "homepage-demo",
      instruction: "Open the project homepage and verify it is visually ready for launch.",
      platform: "browser",
      os: "macos",
      recentActions: [
        { type: "navigate", target: "/homepage-preview.html", at: Date.now() },
        {
          type: "compile",
          target: "homepage-preview.html",
          at: Date.now(),
          metadata: { artifactType: "html" }
        }
      ],
      browser,
      snapshot,
      errors: []
    };

    const advice = getRuntimeAdvice(context);
    console.log("Policy decision:", advice.policy);

    if (advice.policy.shouldCheckVision) {
      const artifact = await registry
        .get<{ session: typeof session; outDir: string; label: string; fullPage: boolean }, { path: string }>("browser.captureScreenshot")
        .run({
          session,
          outDir: artifactDir,
          label: "homepage-preview",
          fullPage: true
        });
      console.log("Captured screenshot:", artifact.path);
    }
  } finally {
    await closeBrowserSession(session);
    await server.close();
  }
}

await main();
