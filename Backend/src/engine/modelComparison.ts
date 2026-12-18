
import type {
  LLMModel,
} from "../types/model.types.js";

import type {
  Workload,
} from "../types/workload.types.js";

import type {
  ModelRecommendation,
  ModelComparisonResult,
} from "../types/recommendation.types.js";

import {
  getTaskTier,
} from "./modelEligibility.js";

import {
  getCompatibleModels,
} from "./modelCompatibility.js";

import {
  PricingResolutionError,
} from "./pricingResolver.js";

export type MonthlyCostCalculator = (
  workload: Workload
) => number;

export function compareModels(
  workload: Workload,
  models: LLMModel[],
  calculateMonthlyCost: MonthlyCostCalculator
): ModelComparisonResult {
  const currentMonthlyCost =
    calculateMonthlyCost(workload);

  if (
    !Number.isFinite(currentMonthlyCost) ||
    currentMonthlyCost < 0
  ) {
    throw new Error("Invalid current monthly cost");
  }

  const compatibleModels = getCompatibleModels(
    models,
    workload
  );

  const recommendations: ModelRecommendation[] = [];

  for (const model of compatibleModels) {
    const taskTier = getTaskTier(
      model,
      workload.taskType
    );

    if (taskTier === null) {
      continue;
    }

    const alternativeWorkload: Workload = {
      ...workload,
      modelId: model.id,
    };

    let alternativeMonthlyCost: number;

        try {
        alternativeMonthlyCost =
            calculateMonthlyCost(alternativeWorkload);
        } catch (error) {
        // Skip alternatives whose pricing cannot be resolved.
        if (error instanceof PricingResolutionError) {
            continue;
        }

        // Unexpected programming errors should not be hidden.
        throw error;
        }

    if (
      !Number.isFinite(alternativeMonthlyCost) ||
      alternativeMonthlyCost < 0 ||
      alternativeMonthlyCost >= currentMonthlyCost
    ) {
      continue;
    }

    const monthlySavings =
      currentMonthlyCost - alternativeMonthlyCost;

    const annualSavings = monthlySavings * 12;

    const savingsPercent =
      (monthlySavings / currentMonthlyCost) * 100;

    recommendations.push({
      modelId: model.id,
      modelName: model.name,
      provider: model.provider,
      taskTier,

      currentMonthlyCost,
      alternativeMonthlyCost,

      monthlySavings,
      annualSavings,
      savingsPercent,

      reason:
        "Lower estimated cost while satisfying the configured task quality and token requirements.",

      tradeOff:
        "Actual quality, latency and token usage may differ. Evaluate on representative workload inputs before switching.",
    });
  }

  // Highest savings first, with deterministic tie-breaking.
  recommendations.sort(
    (a, b) =>
      b.monthlySavings - a.monthlySavings ||
      a.modelId.localeCompare(b.modelId)
  );

  const topRecommendations =
    recommendations.slice(0, 3);

  return {
    workloadId: workload.id,
    currentModelId: workload.modelId,
    currentMonthlyCost,

    eligibleModelCount: compatibleModels.length,

    recommendations: topRecommendations,

    bestRecommendation:
      topRecommendations[0] ?? null,
  };
}
