import { execFile } from "node:child_process";
import { promisify } from "node:util";
import type { Skill } from "../../core/skill.js";

const execFileAsync = promisify(execFile);

export interface DesktopCliInput {
  command: string;
  args?: string[];
  cwd?: string;
}

export const desktopCliExecuteSkill: Skill<DesktopCliInput, { stdout: string; stderr: string }> = {
  id: "desktop.cli.execute",
  kind: "code",
  description: "Execute a local CLI command as a structural interaction path for desktop tasks.",
  async run({ command, args = [], cwd }) {
    const { stdout, stderr } = await execFileAsync(command, args, { cwd });
    return { stdout, stderr };
  }
};
