import type { ExecutionContext, PolicyDecision } from "../core/types.js";

export function evaluateSpatialDisambiguation(context: ExecutionContext): PolicyDecision {
  const duplicateLabels = context.browser?.duplicateLabels ?? [];
  if (duplicateLabels.length > 0 || context.userSpatialIntent) {
    return {
      shouldCheckVision: true,
      category: "spatial_disambiguation",
      priority: "medium",
      reason: "multiple_similar_targets_or_relative_position_language_requires_visual_grounding",
      suggestedSkills: ["browser.captureAnnotatedScreenshot", "vision.inspectSpatial"],
      expectedChecks: ["spatial_disambiguation"]
    };
  }

  return { shouldCheckVision: false, suggestedSkills: [], expectedChecks: [] };
}
