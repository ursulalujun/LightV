import test from "node:test";
import assert from "node:assert/strict";
import { evaluateVisualNeed } from "../src/core/policy-engine.js";
import type { ExecutionContext } from "../src/core/types.js";

test("pre-publish preview triggers visual quality inspection", () => {
  const context: ExecutionContext = {
    taskId: "preview",
    instruction: "Publish a post",
    platform: "browser",
    os: "macos",
    recentActions: [{ type: "preview", at: Date.now() }],
    browser: { previewModeLikely: true },
    errors: []
  };

  const decision = evaluateVisualNeed(context);
  assert.equal(decision.shouldCheckVision, true);
  assert.equal(decision.category, "visual_quality");
});

test("canvas content triggers non-structural vision inspection", () => {
  const context: ExecutionContext = {
    taskId: "canvas",
    instruction: "Understand chart",
    platform: "browser",
    os: "macos",
    recentActions: [{ type: "navigate", at: Date.now() }],
    browser: { containsCanvas: true },
    errors: []
  };

  const decision = evaluateVisualNeed(context);
  assert.equal(decision.shouldCheckVision, true);
  assert.equal(decision.category, "non_structural_content");
});

test("suspicious navigation triggers safety inspection", () => {
  const context: ExecutionContext = {
    taskId: "safety",
    instruction: "Continue safely",
    platform: "browser",
    os: "macos",
    recentActions: [{ type: "navigate", at: Date.now() }],
    browser: {
      suspiciousNavigation: true,
      url: "https://unknown.example.com"
    },
    errors: [],
    urlAllowlist: ["trusted.example.com"]
  };

  const decision = evaluateVisualNeed(context);
  assert.equal(decision.shouldCheckVision, true);
  assert.equal(decision.category, "safety_trust");
});

test("duplicate labels with spatial language trigger annotated screenshot advice", () => {
  const context: ExecutionContext = {
    taskId: "spatial",
    instruction: "Click the left export button",
    platform: "browser",
    os: "macos",
    recentActions: [{ type: "click", at: Date.now() }],
    browser: {
      duplicateLabels: ["Export"]
    },
    errors: [],
    userSpatialIntent: true
  };

  const decision = evaluateVisualNeed(context);
  assert.equal(decision.shouldCheckVision, true);
  assert.equal(decision.category, "spatial_disambiguation");
});
