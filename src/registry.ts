import { SkillRegistry } from "./core/skill.js";
import { browserClickSkill, browserFillSkill, browserNavigateSkill, browserWaitSkill } from "./skills/browser/actions.js";
import { browserSignalsSkill } from "./skills/browser/signals.js";
import { browserSnapshotSkill } from "./skills/browser/snapshot.js";
import { desktopCliExecuteSkill } from "./skills/desktop/cli.js";
import { browserAnnotatedScreenshotSkill, browserPreviewCaptureSkill, browserScreenshotSkill } from "./skills/vision/browser-screenshot.js";
import { macOSFullscreenCaptureSkill, macOSWindowCaptureSkill } from "./skills/vision/macos-window-capture.js";
import {
  inspectCrossModalSkill,
  inspectFailureSkill,
  inspectLayoutSkill,
  inspectNonStructuralSkill,
  inspectSafetySkill,
  inspectSpatialSkill
} from "./skills/vision/mock-inspector.js";
import { snipasteWindowCaptureSkill } from "./skills/vision/snipaste-window-capture.js";

export function createDefaultRegistry(): SkillRegistry {
  const registry = new SkillRegistry();
  registry.register(browserSnapshotSkill);
  registry.register(browserNavigateSkill);
  registry.register(browserClickSkill);
  registry.register(browserFillSkill);
  registry.register(browserWaitSkill);
  registry.register(browserSignalsSkill);
  registry.register(browserScreenshotSkill);
  registry.register(browserAnnotatedScreenshotSkill);
  registry.register(browserPreviewCaptureSkill);
  registry.register(desktopCliExecuteSkill);
  registry.register(macOSWindowCaptureSkill);
  registry.register(macOSFullscreenCaptureSkill);
  registry.register(snipasteWindowCaptureSkill);
  registry.register(inspectFailureSkill);
  registry.register(inspectLayoutSkill);
  registry.register(inspectSafetySkill);
  registry.register(inspectNonStructuralSkill);
  registry.register(inspectSpatialSkill);
  registry.register(inspectCrossModalSkill);

  return registry;
}
