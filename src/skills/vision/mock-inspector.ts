import type { Skill } from "../../core/skill.js";
import type { VisionArtifact, VisionInspectionResult } from "../../core/types.js";

export interface VisionInspectionInput {
  artifact: VisionArtifact;
  instruction?: string;
}

function buildInspector(id: string, description: string, classifier: (input: VisionInspectionInput) => VisionInspectionResult): Skill<VisionInspectionInput, VisionInspectionResult> {
  return {
    id,
    kind: "vision-inspect",
    description,
    async run(input) {
      return classifier(input);
    }
  };
}

export const inspectFailureSkill = buildInspector(
  "vision.inspectFailure",
  "Inspect a screenshot for blocked flows, dialogs, login interruptions, or visible failures.",
  (input) => ({
    ok: true,
    issues: [],
    notes: [`Failure inspection placeholder recorded for ${input.artifact.path}`]
  })
);

export const inspectLayoutSkill = buildInspector(
  "vision.inspectLayout",
  "Inspect a screenshot for truncation, overflow, overlap, occlusion, and layout issues.",
  (input) => ({
    ok: true,
    issues: [],
    notes: [`Layout inspection placeholder recorded for ${input.artifact.path}`]
  })
);

export const inspectSafetySkill = buildInspector(
  "vision.inspectSafety",
  "Inspect a screenshot for browser warnings, phishing-like UI, or unsafe visual content.",
  (input) => ({
    ok: true,
    issues: [],
    notes: [`Safety inspection placeholder recorded for ${input.artifact.path}`]
  })
);

export const inspectNonStructuralSkill = buildInspector(
  "vision.inspectNonStructural",
  "Inspect a screenshot for chart, image, video, map, canvas, or PDF content that the DOM cannot recover reliably.",
  (input) => ({
    ok: true,
    issues: [],
    notes: [`Non-structural inspection placeholder recorded for ${input.artifact.path}`]
  })
);

export const inspectSpatialSkill = buildInspector(
  "vision.inspectSpatial",
  "Inspect a screenshot to disambiguate multiple similar targets based on relative position.",
  (input) => ({
    ok: true,
    issues: [],
    notes: [`Spatial inspection placeholder recorded for ${input.artifact.path}`]
  })
);

export const inspectCrossModalSkill = buildInspector(
  "vision.inspectCrossModal",
  "Inspect a screenshot to compare visible state against DOM-derived expectations.",
  (input) => ({
    ok: true,
    issues: [],
    notes: [`Cross-modal inspection placeholder recorded for ${input.artifact.path}`]
  })
);
