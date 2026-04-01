import { execFile } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { promisify } from "node:util";
import { dirname } from "node:path";
import type { Skill } from "../../core/skill.js";
import type { VisionArtifact } from "../../core/types.js";

const execFileAsync = promisify(execFile);

export interface MacOSCaptureInput {
  path: string;
  windowId?: string;
}

async function ensureParent(path: string): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
}

export const macOSWindowCaptureSkill: Skill<MacOSCaptureInput, VisionArtifact> = {
  id: "desktop.window.capture",
  kind: "vision-capture",
  description: "Capture a window screenshot on macOS using screencapture.",
  async run({ path, windowId }) {
    if (process.platform !== "darwin") {
      throw new Error("desktop.window.capture is only implemented for macOS in v1.");
    }
    await ensureParent(path);
    const args = ["-x"];
    if (windowId) {
      args.push("-l", windowId);
    }
    args.push(path);
    await execFileAsync("screencapture", args);
    return {
      kind: "window_capture",
      path,
      metadata: { windowId: windowId ?? "front" }
    };
  }
};

export const macOSFullscreenCaptureSkill: Skill<MacOSCaptureInput, VisionArtifact> = {
  id: "desktop.fullscreen.capture",
  kind: "vision-capture",
  description: "Capture the fullscreen desktop on macOS.",
  async run({ path }) {
    if (process.platform !== "darwin") {
      throw new Error("desktop.fullscreen.capture is only implemented for macOS in v1.");
    }
    await ensureParent(path);
    await execFileAsync("screencapture", ["-x", path]);
    return { kind: "fullscreen_capture", path };
  }
};
