import type { ExecutionContext, PolicyDecision } from "./types.js";
import { evaluateCrossModalConsistency } from "../policies/cross-modal-consistency.js";
import { evaluateFailureRecovery } from "../policies/failure-recovery.js";
import { evaluateNonStructuralContent } from "../policies/non-structural-content.js";
import { evaluateSafetyTrust } from "../policies/safety-trust.js";
import { evaluateSpatialDisambiguation } from "../policies/spatial-disambiguation.js";
import { evaluateVisualQuality } from "../policies/visual-quality.js";

export function evaluateVisualNeed(context: ExecutionContext): PolicyDecision {
  const evaluators = [
    evaluateSafetyTrust,
    evaluateFailureRecovery,
    evaluateVisualQuality,
    evaluateNonStructuralContent,
    evaluateSpatialDisambiguation,
    evaluateCrossModalConsistency
  ];

  for (const evaluator of evaluators) {
    const decision = evaluator(context);
    if (decision.shouldCheckVision) {
      return decision;
    }
  }

  return {
    shouldCheckVision: false,
    suggestedSkills: [],
    expectedChecks: []
  };
}
