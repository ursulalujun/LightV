import type { Skill } from "../../core/skill.js";
import type { BrowserSignals } from "../../core/types.js";
import type { BrowserSession } from "./playwright-manager.js";

export interface BrowserSignalsInput {
  session: BrowserSession;
  expectedText?: string;
  trustedDomains?: string[];
}

export const browserSignalsSkill: Skill<BrowserSignalsInput, BrowserSignals> = {
  id: "browser.getSignals",
  kind: "code",
  description: "Collect structural browser signals that help decide whether visual inspection is needed.",
  async run({ session, expectedText, trustedDomains }) {
    const url = session.page.url();
    const hostname = (() => {
      try {
        return new URL(url).hostname;
      } catch {
        return undefined;
      }
    })();

    const domSignals = await session.page.evaluate((expected) => {
      const dialogLike = Boolean(
        document.querySelector("[role='dialog'], dialog, .modal, .popup, [aria-modal='true']")
      );
      const buttons = Array.from(document.querySelectorAll("button, [role='button']"))
        .map((el) => el.textContent?.trim())
        .filter((text): text is string => Boolean(text));
      const duplicates = buttons.filter((label, index) => buttons.indexOf(label) !== index);
      const svgNodeCount = document.querySelectorAll("svg *").length;
      const text = document.body.innerText;

      return {
        title: document.title,
        hasDialog: dialogLike,
        duplicateLabels: Array.from(new Set(duplicates)).slice(0, 10),
        containsCanvas: document.querySelector("canvas") !== null,
        containsComplexSvg: svgNodeCount > 24,
        containsPdfViewer:
          document.querySelector("embed[type='application/pdf'], iframe[src*='.pdf'], pdf-viewer") !== null,
        containsVideo: document.querySelector("video") !== null,
        previewModeLikely: /预览|preview|发布|publish/i.test(text),
        permissionPromptLikely: /允许|permission|麦克风|相机|通知/i.test(text),
        loginRedirectLikely: /登录|sign in|验证码|password|手机号/i.test(text),
        visibleStateMismatchLikely:
          expected ? !text.includes(expected) && document.querySelector("input, textarea") !== null : false
      };
    }, expectedText);

    return {
      url,
      title: domSignals.title,
      loadState: "domcontentloaded",
      hasDialog: domSignals.hasDialog,
      hasPopup: false,
      hasDownload: false,
      permissionPromptLikely: domSignals.permissionPromptLikely,
      loginRedirectLikely: domSignals.loginRedirectLikely,
      duplicateLabels: domSignals.duplicateLabels,
      containsCanvas: domSignals.containsCanvas,
      containsComplexSvg: domSignals.containsComplexSvg,
      containsPdfViewer: domSignals.containsPdfViewer,
      containsVideo: domSignals.containsVideo,
      previewModeLikely: domSignals.previewModeLikely,
      suspiciousNavigation:
        hostname !== undefined &&
        trustedDomains !== undefined &&
        !trustedDomains.some((domain) => hostname === domain || hostname.endsWith(`.${domain}`)),
      unknownDomain:
        hostname !== undefined &&
        trustedDomains !== undefined &&
        !trustedDomains.some((domain) => hostname === domain || hostname.endsWith(`.${domain}`)),
      expectedDomChangeObserved: expectedText ? !domSignals.visibleStateMismatchLikely : true,
      visibleStateMismatchLikely: domSignals.visibleStateMismatchLikely
    };
  }
};
