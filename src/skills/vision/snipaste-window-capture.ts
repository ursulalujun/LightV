import { access } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import type { Skill } from "../../core/skill.js";
import type { VisionArtifact } from "../../core/types.js";

const execFileAsync = promisify(execFile);

export interface SnipasteCaptureInput {
  path: string;
  snipastePath?: string;
}

export const snipasteWindowCaptureSkill: Skill<SnipasteCaptureInput, VisionArtifact> = {
  id: "desktop.snipaste.captureWindow",
  kind: "vision-capture",
  description: "Capture the active window with Snipaste when installed on macOS.",
  async run({ path, snipastePath = "/Applications/Snipaste.app/Contents/MacOS/Snipaste" }) {
    if (process.platform !== "darwin") {
      throw new Error("desktop.snipaste.captureWindow is only implemented for macOS in v1.");
    }
    await access(snipastePath);
    await execFileAsync(snipastePath, ["snip", "--full", "-o", path]);
    return { kind: "window_capture", path, metadata: { tool: "snipaste" } };
  }
};
