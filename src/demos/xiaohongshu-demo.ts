import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { createDefaultRegistry, createBrowserSession, closeBrowserSession, getRuntimeAdvice } from "../index.js";
import { startFixtureServer } from "../fixtures/serve.js";
import type { BrowserSignals, ExecutionContext, SnapshotSummary } from "../core/types.js";

function getArg(flag: string): string | undefined {
  const index = process.argv.indexOf(flag);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

async function main(): Promise<void> {
  const dryRun = process.argv.includes("--dry-run");
  const title = getArg("--title") ?? "LightV 发布前视觉检查";
  const body =
    getArg("--body") ??
    "先用 DOM 完成输入，再在预览阶段按需触发视觉检查，确认断行、排版和预览一致性。";

  const registry = createDefaultRegistry();
  const artifactDir = join(process.cwd(), "artifacts", "xhs-demo");
  await mkdir(artifactDir, { recursive: true });

  if (dryRun) {
    const server = await startFixtureServer(4174);
    const session = await createBrowserSession(true);
    try {
      await registry.get<{ session: typeof session; url: string }, { url: string }>("browser.navigate").run({
        session,
        url: `http://127.0.0.1:${server.port}/xhs-preview.html`
      });
      await registry.get<{ session: typeof session; selector: string; value: string }, { ok: true }>("browser.fill").run({
        session,
        selector: "#title",
        value: title
      });
      await registry.get<{ session: typeof session; selector: string; value: string }, { ok: true }>("browser.fill").run({
        session,
        selector: "#body",
        value: body
      });

      const snapshot = await registry.get<{ session: typeof session }, SnapshotSummary>("browser.snapshot").run({ session });
      const browser = (await registry
        .get<{ session: typeof session; expectedText: string; trustedDomains: string[] }, BrowserSignals>("browser.getSignals")
        .run({
          session,
          expectedText: title,
          trustedDomains: ["127.0.0.1", "localhost"]
        })) as BrowserSignals;

      const context: ExecutionContext = {
        taskId: "xhs-demo-dry-run",
        instruction: "Publish a Xiaohongshu post and verify the preview visually before publish.",
        platform: "browser",
        os: "macos",
        recentActions: [
          { type: "fill", target: "#title", at: Date.now() - 1000 },
          { type: "fill", target: "#body", at: Date.now() - 500 },
          { type: "preview", target: "preview-pane", at: Date.now(), metadata: { stage: "pre_publish" } }
        ],
        browser,
        snapshot,
        errors: []
      };

      const advice = getRuntimeAdvice(context);
      console.log("Policy decision:", advice.policy);

      if (advice.policy.shouldCheckVision) {
        const artifact = await registry
          .get<{ session: typeof session; outDir: string; label: string; fullPage: boolean }, { path: string }>("browser.capturePreview")
          .run({
            session,
            outDir: artifactDir,
            label: "xhs-preview",
            fullPage: true
          });
        console.log("Captured preview:", artifact.path);
      }
    } finally {
      await closeBrowserSession(session);
      await server.close();
    }
    return;
  }

  const targetUrl = "https://creator.xiaohongshu.com/publish/publish";
  const session = await createBrowserSession(false);
  try {
    await registry.get<{ session: typeof session; url: string }, { url: string }>("browser.navigate").run({
      session,
      url: targetUrl
    });
    console.log(`Opened ${targetUrl}`);
    console.log("This live demo intentionally stops after navigation so the user can log in and continue manually.");
  } finally {
    await closeBrowserSession(session);
  }
}

await main();
