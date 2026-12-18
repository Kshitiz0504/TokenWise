
import type {
  LLMModel,
  ModelTier,
  TaskType,
} from "../types/model.types.js";

import type {
  QualityRequirement,
} from "../types/workload.types.js";

const TIER_RANK: Record<ModelTier, number> = {
  frontier: 3,
  mid: 2,
  small: 1,
};

const MINIMUM_QUALITY: Record<QualityRequirement, number> = {
  frontier: 3,
  good_enough: 2,
  cheapest: 1,
};

// Retrieve the model's quality tier for a specific task.
export function getTaskTier(
  model: LLMModel,
  taskType: TaskType
): ModelTier | null {
  return model.taskTiers[taskType] ?? null;
}

// Check whether a tier satisfies the user's requirement.
export function meetsQualityRequirement(
  tier: ModelTier,
  requirement: QualityRequirement
): boolean {
  return TIER_RANK[tier] >= MINIMUM_QUALITY[requirement];
}

// Check task-specific model eligibility.
export function isModelQualityEligible(
  model: LLMModel,
  taskType: TaskType,
  requirement: QualityRequirement
): boolean {
  const taskTier = getTaskTier(model, taskType);

  if (taskTier === null) {
    return false;
  }

  return meetsQualityRequirement(
    taskTier,
    requirement
  );
}

// Return models satisfying the requested quality level.
export function filterQualityEligibleModels(
  models: LLMModel[],
  taskType: TaskType,
  requirement: QualityRequirement
): LLMModel[] {
  return models.filter((model) =>
    isModelQualityEligible(
      model,
      taskType,
      requirement
    )
  );
}
