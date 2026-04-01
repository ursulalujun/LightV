import { createDefaultRegistry, getRuntimeAdvice } from "../src/index.js";
import type { ExecutionContext } from "../src/core/types.js";

export interface OpenClawLikeTool {
  name: string;
  description: string;
  invoke(input: unknown): Promise<unknown>;
}

export function buildLightVTools(): OpenClawLikeTool[] {
  const registry = createDefaultRegistry();
  return registry.list().map((meta) => ({
    name: meta.id,
    description: meta.description,
    async invoke(input: unknown) {
      return registry.get(meta.id).run(input as never);
    }
  }));
}

export function getLightVPolicyAdvice(context: ExecutionContext) {
  return getRuntimeAdvice(context);
}
