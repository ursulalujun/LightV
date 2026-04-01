import { evaluateVisualNeed } from "./policy-engine.js";
import type { ExecutionContext, PolicyDecision } from "./types.js";

export interface RuntimeAdvice {
  policy: PolicyDecision;
  suggestedNextStep: string;
}

export function getRuntimeAdvice(context: ExecutionContext): RuntimeAdvice {
  const policy = evaluateVisualNeed(context);
  const suggestedNextStep = policy.shouldCheckVision
    ? `Consider invoking one of: ${policy.suggestedSkills.join(", ")}`
    : "Continue with structural interaction unless the agent has a better reason to inspect visually.";

  return { policy, suggestedNextStep };
}
