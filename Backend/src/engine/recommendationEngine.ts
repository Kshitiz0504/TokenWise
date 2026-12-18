
import {
  calculateBaselineCost,
} from "./baselineCalculator.js";

import {
  compareModels,
} from "./modelComparison.js";

import type {
  Workload,
} from "../types/workload.types.js";

import type {
  LLMModel,
} from "../types/model.types.js";

import type {
  ModelComparisonResult,
} from "../types/recommendation.types.js";

// Generate recommendations for one workload.
export function recommendModels(
  workload: Workload,
  models: LLMModel[]
): ModelComparisonResult {
  return compareModels(
    workload,
    models,
    (candidateWorkload) =>
      calculateBaselineCost(candidateWorkload)
        .monthlyCost
  );
}

// Generate recommendations for multiple workloads.
export function recommendAllWorkloads(
  workloads: Workload[],
  models: LLMModel[]
): ModelComparisonResult[] {
  return workloads.map((workload) =>
    recommendModels(workload, models)
  );
}
