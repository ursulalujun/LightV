import type { ExecutionContext, PolicyDecision } from "../core/types.js";

export function evaluateVisualQuality(context: ExecutionContext): PolicyDecision {
  const browser = context.browser;
  const recentAction = context.recentActions.at(-1);

  const isPrePublishPreview =
    browser?.previewModeLikely ||
    recentAction?.type === "preview" ||
    recentAction?.metadata?.stage === "pre_publish";

  if (isPrePublishPreview) {
    return {
      shouldCheckVision: true,
      category: "visual_quality",
      priority: "high",
      reason: "pre_publish_or_preview_stage_requires_visual_layout_verification",
      suggestedSkills: ["browser.capturePreview", "vision.inspectLayout"],
      expectedChecks: ["layout_verification"]
    };
  }

  const compileAction =
    recentAction?.type === "compile" &&
    ["markdown", "html", "pdf"].includes(String(recentAction.metadata?.artifactType ?? ""));

  if (compileAction) {
    return {
      shouldCheckVision: true,
      category: "visual_quality",
      priority: "high",
      reason: "compiled_artifact_should_be_checked_for_overflow_overlap_or_truncation",
      suggestedSkills: ["browser.captureScreenshot", "vision.inspectLayout"],
      expectedChecks: ["layout_verification"]
    };
  }

  return { shouldCheckVision: false, suggestedSkills: [], expectedChecks: [] };
}
