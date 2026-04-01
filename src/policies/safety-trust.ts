import type { ExecutionContext, PolicyDecision } from "../core/types.js";

function domainFromUrl(raw?: string): string | undefined {
  if (!raw) {
    return undefined;
  }
  try {
    return new URL(raw).hostname;
  } catch {
    return undefined;
  }
}

export function evaluateSafetyTrust(context: ExecutionContext): PolicyDecision {
  const browser = context.browser;
  const navAction = context.recentActions.at(-1);
  if (!browser) {
    return { shouldCheckVision: false, suggestedSkills: [], expectedChecks: [] };
  }

  const currentDomain = domainFromUrl(browser.url);
  const suspiciousDomain =
    currentDomain &&
    context.urlAllowlist &&
    !context.urlAllowlist.some((allowed) => currentDomain === allowed || currentDomain.endsWith(`.${allowed}`));

  const suspiciousEvent =
    browser.suspiciousNavigation ||
    browser.unknownDomain ||
    browser.hasDownload ||
    browser.permissionPromptLikely ||
    browser.loginRedirectLikely ||
    (navAction?.type === "navigate" && suspiciousDomain);

  if (suspiciousEvent) {
    return {
      shouldCheckVision: true,
      category: "safety_trust",
      priority: "high",
      reason: "suspicious_navigation_download_permission_or_login_interrupt",
      suggestedSkills: ["browser.captureScreenshot", "vision.inspectSafety"],
      expectedChecks: ["security_warning_check"]
    };
  }

  return { shouldCheckVision: false, suggestedSkills: [], expectedChecks: [] };
}
