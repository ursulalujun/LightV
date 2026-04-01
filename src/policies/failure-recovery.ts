import type { ExecutionContext, PolicyDecision } from "../core/types.js";

export function evaluateFailureRecovery(context: ExecutionContext): PolicyDecision {
  const browser = context.browser;
  const recentAction = context.recentActions.at(-1);
  if (!browser || !recentAction) {
    return { shouldCheckVision: false, suggestedSkills: [], expectedChecks: [] };
  }

  const timedOutClick =
    recentAction.type === "click" &&
    (context.lastActionAgeMs ?? 0) > 5000 &&
    browser.expectedDomChangeObserved === false;

  if (timedOutClick) {
    return {
      shouldCheckVision: true,
      category: "failure_recovery",
      priority: "high",
      reason: "click_timed_out_without_observable_dom_progress",
      suggestedSkills: ["browser.captureScreenshot", "vision.inspectFailure"],
      expectedChecks: ["screenshot_reality_check"]
    };
  }

  if (browser.loadState === "error" || browser.loadError) {
    return {
      shouldCheckVision: true,
      category: "failure_recovery",
      priority: "high",
      reason: "page_load_failed_or_navigation_error",
      suggestedSkills: ["browser.captureScreenshot", "vision.inspectFailure"],
      expectedChecks: ["screenshot_reality_check"]
    };
  }

  if (browser.hasDialog || browser.hasPopup || browser.loginRedirectLikely || browser.permissionPromptLikely) {
    return {
      shouldCheckVision: true,
      category: "failure_recovery",
      priority: "high",
      reason: "interrupting_dialog_popup_login_or_permission_flow",
      suggestedSkills: ["browser.captureScreenshot", "vision.inspectFailure"],
      expectedChecks: ["screenshot_reality_check"]
    };
  }

  if (browser.visibleStateMismatchLikely) {
    return {
      shouldCheckVision: true,
      category: "failure_recovery",
      priority: "high",
      reason: "dom_state_appears_inconsistent_with_visible_state",
      suggestedSkills: ["browser.captureAnnotatedScreenshot", "vision.inspectCrossModal"],
      expectedChecks: ["cross_modal_consistency"]
    };
  }

  return { shouldCheckVision: false, suggestedSkills: [], expectedChecks: [] };
}
