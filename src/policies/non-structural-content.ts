import type { ExecutionContext, PolicyDecision } from "../core/types.js";

export function evaluateNonStructuralContent(context: ExecutionContext): PolicyDecision {
  const browser = context.browser;
  if (!browser) {
    return { shouldCheckVision: false, suggestedSkills: [], expectedChecks: [] };
  }

  if (browser.containsCanvas || browser.containsComplexSvg || browser.containsPdfViewer || browser.containsVideo) {
    return {
      shouldCheckVision: true,
      category: "non_structural_content",
      priority: "medium",
      reason: "page_contains_non_structural_content_that_dom_cannot_reliably_describe",
      suggestedSkills: ["browser.captureScreenshot", "vision.inspectNonStructural"],
      expectedChecks: ["non_structural_content_inspection"]
    };
  }

  return { shouldCheckVision: false, suggestedSkills: [], expectedChecks: [] };
}
