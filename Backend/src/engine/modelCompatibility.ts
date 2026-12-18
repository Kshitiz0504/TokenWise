
import type {
  LLMModel,
} from "../types/model.types.js";

import type {
  Workload,
} from "../types/workload.types.js";

import {
  isModelQualityEligible,
} from "./modelEligibility.js";

export type CompatibilityReason =
  | "QUALITY_REQUIREMENT_NOT_MET"
  | "CONTEXT_WINDOW_UNKNOWN"
  | "OUTPUT_LIMIT_UNKNOWN"
  | "CONTEXT_WINDOW_EXCEEDED"
  | "OUTPUT_LIMIT_EXCEEDED";

export interface CompatibilityResult {
  compatible: boolean;
  reasons: CompatibilityReason[];
}

// Check whether a model can support the workload.
export function checkModelCompatibility(
  model: LLMModel,
  workload: Workload
): CompatibilityResult {
  const reasons: CompatibilityReason[] = [];

  // 1. Check task-specific quality.
  if (
    !isModelQualityEligible(
      model,
      workload.taskType,
      workload.qualityRequirement
    )
  ) {
    reasons.push("QUALITY_REQUIREMENT_NOT_MET");
  }

  // 2. Check combined context window.
  const totalTokens =
    workload.inputTokens + workload.outputTokens;

  if (model.contextWindow === null) {
    reasons.push("CONTEXT_WINDOW_UNKNOWN");
  } else if (totalTokens > model.contextWindow) {
    reasons.push("CONTEXT_WINDOW_EXCEEDED");
  }

  // 3. Check maximum output tokens.
  if (model.maxOutputTokens === null) {
    reasons.push("OUTPUT_LIMIT_UNKNOWN");
  } else if (
    workload.outputTokens > model.maxOutputTokens
  ) {
    reasons.push("OUTPUT_LIMIT_EXCEEDED");
  }

  return {
    compatible: reasons.length === 0,
    reasons,
  };
}

// Return compatible alternative models.
export function getCompatibleModels(
  models: LLMModel[],
  workload: Workload
): LLMModel[] {
  return models.filter((model) => {
    // Exclude the current model from alternatives.
    if (model.id === workload.modelId) {
      return false;
    }

    return checkModelCompatibility(
      model,
      workload
    ).compatible;
  });
}
