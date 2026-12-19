
import { calculateBaselineCost } from "./baselineCalculator.js";
import { recommendModels } from "./recommendationEngine.js";

import type { LLMModel } from "../types/model.types.js";
import type {
  Workload,
  QualityRequirement,
} from "../types/workload.types.js";

// ==========================================
// ROUTING ASSUMPTIONS
// ==========================================

export const DEFAULT_ROUTING_PERCENTAGES: Record<
  QualityRequirement,
  number
> = {
  frontier: 0,
  good_enough: 30,
  cheapest: 50,
};

// ==========================================
// RESULT INTERFACE
// ==========================================

export interface RoutingOptimizationResult {
  applied: boolean;

  originalModelId: string;
  originalModelName: string;

  routedModelId: string | null;
  routedModelName: string | null;

  monthlyRequests: number;

  routingPercent: number;
  originalModelRequests: number;
  routedModelRequests: number;

  originalModelCost: number;
  routedModelCost: number;

  originalMonthlyCost: number;
  optimizedMonthlyCost: number;

  monthlySavings: number;
  annualSavings: number;
  savingsPercent: number;

  assumptions: string[];
  reason: string;
}

// ==========================================
// ROUTING OPTIMIZER
// ==========================================

export function optimizeRouting(
  workload: Workload,
  models: LLMModel[],
  routingPercent: number =
    DEFAULT_ROUTING_PERCENTAGES[
      workload.qualityRequirement
    ]
): RoutingOptimizationResult {

  // Validate the routing percentage.

  if (
    !Number.isFinite(routingPercent) ||
    routingPercent < 0 ||
    routingPercent > 100
  ) {
    throw new Error(
      "Routing percentage must be between 0 and 100."
    );
  }

  // Calculate the original workload cost.

  const baseline = calculateBaselineCost(workload);

  const originalMonthlyCost =
    baseline.monthlyCost;

  // Return the original workload when routing
  // is unsupported or does not provide savings.

  const noOptimization = (
    reason: string
  ): RoutingOptimizationResult => ({
    applied: false,

    originalModelId: baseline.modelId,
    originalModelName: baseline.modelName,

    routedModelId: null,
    routedModelName: null,

    monthlyRequests: workload.monthlyRequests,

    routingPercent: 0,
    originalModelRequests: workload.monthlyRequests,
    routedModelRequests: 0,

    originalModelCost: originalMonthlyCost,
    routedModelCost: 0,

    originalMonthlyCost,
    optimizedMonthlyCost: originalMonthlyCost,

    monthlySavings: 0,
    annualSavings: 0,
    savingsPercent: 0,

    assumptions: [],
    reason,
  });

  // Preserve strict frontier-quality workloads.

  if (workload.qualityRequirement === "frontier") {
    return noOptimization(
      "Routing is disabled for strict frontier-quality workloads."
    );
  }

  if (
    routingPercent === 0 ||
    workload.monthlyRequests <= 0
  ) {
    return noOptimization(
      "No requests are eligible for model routing."
    );
  }

  // Split the workload into two request groups.

  const routedModelRequests = Math.floor(
    workload.monthlyRequests *
      (routingPercent / 100)
  );

  const originalModelRequests =
    workload.monthlyRequests - routedModelRequests;

  if (routedModelRequests === 0) {
    return noOptimization(
      "No complete requests qualify for routing."
    );
  }

  // Full migration is handled by model replacement,
  // not by partial routing.

  if (originalModelRequests === 0) {
    return noOptimization(
      "A 100% migration should be evaluated as full model replacement."
    );
  }

  // Find cheaper models that satisfy the existing
  // task quality and token compatibility requirements.

  const recommendations = recommendModels(
    workload,
    models
  );

  const bestRecommendation =
    recommendations.bestRecommendation;

  if (!bestRecommendation) {
    return noOptimization(
      "No cheaper compatible routing model was found."
    );
  }

  // Create the retained workload.

  const originalModelWorkload: Workload = {
    ...workload,
    monthlyRequests: originalModelRequests,
  };

  // Create the routed workload.

  const routedModelWorkload: Workload = {
    ...workload,
    modelId: bestRecommendation.modelId,
    monthlyRequests: routedModelRequests,
  };

  // Calculate the two independent costs.

  const originalModelCost =
    calculateBaselineCost(
      originalModelWorkload
    ).monthlyCost;

  const routedModelCost =
    calculateBaselineCost(
      routedModelWorkload
    ).monthlyCost;

  const optimizedMonthlyCost =
    originalModelCost + routedModelCost;

  const monthlySavings =
    originalMonthlyCost - optimizedMonthlyCost;

  // Never recommend cost-increasing routing.

  if (monthlySavings <= 0) {
    return noOptimization(
      "Model routing does not reduce estimated costs."
    );
  }

  const actualRoutingPercent =
    (routedModelRequests /
      workload.monthlyRequests) * 100;

  return {
    applied: true,

    originalModelId: baseline.modelId,
    originalModelName: baseline.modelName,

    routedModelId: bestRecommendation.modelId,
    routedModelName: bestRecommendation.modelName,

    monthlyRequests: workload.monthlyRequests,

    routingPercent: actualRoutingPercent,
    originalModelRequests,
    routedModelRequests,

    originalModelCost,
    routedModelCost,

    originalMonthlyCost,
    optimizedMonthlyCost,

    monthlySavings,
    annualSavings: monthlySavings * 12,

    savingsPercent:
      originalMonthlyCost > 0
        ? (monthlySavings / originalMonthlyCost) * 100
        : 0,

    assumptions: [
      `${routingPercent}% of requests are assumed suitable for a cheaper model.`,
      "Complex requests remain on the original model.",
      "Both request groups have identical average token usage.",
      "The alternative model satisfies the configured task quality tier.",
      "Routing infrastructure and classification costs are excluded.",
      "Caching and batch discounts are not included in this standalone calculation.",
      "Representative workload evaluation is required before migration.",
    ],

    reason:
      `Route simpler requests to ${bestRecommendation.modelName} while retaining ${baseline.modelName} for the remaining requests.`,
  };
}
