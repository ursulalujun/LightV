export type SkillKind = "code" | "vision-capture" | "vision-inspect";

export type VisualTriggerCategory =
  | "failure_recovery"
  | "visual_quality"
  | "safety_trust"
  | "non_structural_content"
  | "spatial_disambiguation"
  | "cross_modal_consistency";

export type Priority = "low" | "medium" | "high";

export type SuggestedCheckType =
  | "screenshot_reality_check"
  | "layout_verification"
  | "security_warning_check"
  | "non_structural_content_inspection"
  | "spatial_disambiguation"
  | "cross_modal_consistency";

export interface ActionRecord {
  type:
    | "navigate"
    | "click"
    | "fill"
    | "submit"
    | "wait"
    | "upload"
    | "preview"
    | "compile"
    | "download"
    | "custom";
  target?: string;
  at: number;
  metadata?: Record<string, string | number | boolean>;
}

export interface NavigationRecord {
  from?: string;
  to: string;
  reason: "user" | "redirect" | "popup" | "download" | "unknown";
}

export interface BrowserSignals {
  url?: string;
  title?: string;
  loadState?: "loading" | "domcontentloaded" | "networkidle" | "error";
  hasDialog?: boolean;
  hasPopup?: boolean;
  hasDownload?: boolean;
  downloadFilename?: string;
  loadError?: string;
  permissionPromptLikely?: boolean;
  loginRedirectLikely?: boolean;
  duplicateLabels?: string[];
  containsCanvas?: boolean;
  containsComplexSvg?: boolean;
  containsPdfViewer?: boolean;
  containsVideo?: boolean;
  previewModeLikely?: boolean;
  suspiciousNavigation?: boolean;
  unknownDomain?: boolean;
  postConditionMet?: boolean;
  expectedDomChangeObserved?: boolean;
  visibleStateMismatchLikely?: boolean;
}

export interface SnapshotSummary {
  source: "dom" | "accessibility" | "cli" | "accessibility_tree";
  textExcerpt: string;
  actionableRefs?: Array<{
    ref: string;
    role?: string;
    name?: string;
  }>;
}

export interface ExecutionContext {
  taskId: string;
  instruction: string;
  platform: "browser" | "desktop" | "hybrid";
  os: "macos" | "linux" | "windows";
  urlAllowlist?: string[];
  recentActions: ActionRecord[];
  browser?: BrowserSignals;
  snapshot?: SnapshotSummary;
  errors: string[];
  lastActionAgeMs?: number;
  userSpatialIntent?: boolean;
}

export interface PolicyDecision {
  shouldCheckVision: boolean;
  category?: VisualTriggerCategory;
  priority?: Priority;
  reason?: string;
  suggestedSkills: string[];
  expectedChecks: SuggestedCheckType[];
}

export interface VisionArtifact {
  kind: "browser_screenshot" | "window_capture" | "fullscreen_capture";
  path: string;
  metadata?: Record<string, string | number | boolean>;
}

export interface VisionInspectionResult {
  ok: boolean;
  issues: string[];
  notes?: string[];
}

export interface SkillExecutionContext {
  cwd?: string;
  traces?: string[];
}
