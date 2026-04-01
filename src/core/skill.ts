import type { SkillExecutionContext, SkillKind } from "./types.js";

export interface Skill<Input, Output> {
  id: string;
  kind: SkillKind;
  description: string;
  run(input: Input, context?: SkillExecutionContext): Promise<Output>;
}

export class SkillRegistry {
  private readonly skills = new Map<string, Skill<unknown, unknown>>();

  register<Input, Output>(skill: Skill<Input, Output>): void {
    this.skills.set(skill.id, skill as Skill<unknown, unknown>);
  }

  get<Input, Output>(id: string): Skill<Input, Output> {
    const skill = this.skills.get(id);
    if (!skill) {
      throw new Error(`Skill not found: ${id}`);
    }
    return skill as Skill<Input, Output>;
  }

  list(): Array<{ id: string; kind: SkillKind; description: string }> {
    return Array.from(this.skills.values()).map((skill) => ({
      id: skill.id,
      kind: skill.kind,
      description: skill.description
    }));
  }
}
