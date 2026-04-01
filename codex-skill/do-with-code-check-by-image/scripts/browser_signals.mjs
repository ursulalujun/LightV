#!/usr/bin/env node

import { boolArg, parseArgs, printJson, withPage } from "./common.mjs";

const args = parseArgs(process.argv.slice(2));
const url = args.url;

if (!url) {
  throw new Error("Missing required argument: --url");
}

const trustedDomains = process.argv.filter((item, index, all) => all[index - 1] === "--trusted-domain");

const payload = await withPage(url, boolArg(args.headless, true), async (page) => {
  const domSignals = await page.evaluate((expectedText) => {
    const text = document.body.innerText;
    const buttons = Array.from(document.querySelectorAll("button, [role='button']"))
      .map((el) => el.textContent?.trim())
      .filter(Boolean);
    const duplicateLabels = [...new Set(buttons.filter((label, index) => buttons.indexOf(label) !== index))];
    return {
      title: document.title,
      hasDialog: Boolean(document.querySelector("[role='dialog'], dialog, .modal, .popup, [aria-modal='true']")),
      duplicateLabels,
      containsCanvas: document.querySelector("canvas") !== null,
      containsComplexSvg: document.querySelectorAll("svg *").length > 24,
      containsPdfViewer:
        document.querySelector("embed[type='application/pdf'], iframe[src*='.pdf'], pdf-viewer") !== null,
      containsVideo: document.querySelector("video") !== null,
      previewModeLikely: /预览|preview|发布|publish/i.test(text),
      permissionPromptLikely: /允许|permission|麦克风|相机|通知/i.test(text),
      loginRedirectLikely: /登录|sign in|验证码|password|手机号/i.test(text),
      visibleStateMismatchLikely: expectedText ? !text.includes(expectedText) : false
    };
  }, args["expected-text"]);

  const pageUrl = page.url();
  let hostname;
  try {
    hostname = new URL(pageUrl).hostname;
  } catch {
    hostname = undefined;
  }

  const unknownDomain =
    hostname !== undefined &&
    trustedDomains.length > 0 &&
    !trustedDomains.some((domain) => hostname === domain || hostname.endsWith(`.${domain}`));

  return {
    url: pageUrl,
    title: domSignals.title,
    loadState: "domcontentloaded",
    ...domSignals,
    hasPopup: false,
    hasDownload: false,
    suspiciousNavigation: unknownDomain,
    unknownDomain,
    expectedDomChangeObserved: args["expected-text"] ? !domSignals.visibleStateMismatchLikely : true
  };
});

printJson(payload);
