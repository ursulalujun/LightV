import type { ExecutionContext, PolicyDecision } from "../core/types.js";

export function evaluateCrossModalConsistency(context: ExecutionContext): PolicyDecision {
  const browser = context.browser;
  if (!browser) {
    return { shouldCheckVision: false, suggestedSkills: [], expectedChecks: [] };
  }

  if (browser.postConditionMet === true && browser.visibleStateMismatchLikely === true) {
    return {
      shouldCheckVision: true,
      category: "cross_modal_consistency",
      priority: "high",
      reason: "dom_post_condition_met_but_visible_state_likely_incorrect",
      suggestedSkills: ["browser.captureScreenshot", "vision.inspectCrossModal"],
      expectedChecks: ["cross_modal_consistency"]
    };
  }

  if (browser.previewModeLikely && browser.postConditionMet === true) {
    return {
      shouldCheckVision: true,
      category: "cross_modal_consistency",
      priority: "medium",
      reason: "preview_and_editor_state_should_be_compared_for_consistency",
      suggestedSkills: ["browser.capturePreview", "vision.inspectCrossModal"],
      expectedChecks: ["cross_modal_consistency"]
    };
  }

  return { shouldCheckVision: false, suggestedSkills: [], expectedChecks: [] };
}
