
import { resolvePricing } from "./pricingResolver.js";
import type { Workload } from "../types/workload.types.js";

const TOKENS_PER_MILLION = 1_000_000;
const MAX_BATCH_COMPLETION_HOURS = 24;

export interface BatchOptimizationResult {
  modelId: string;
  applied: boolean;

  monthlyRequests: number;
  standardRequests: number;
  batchRequests: number;

  standardInputTokens: number;
  standardOutputTokens: number;

  batchInputTokens: number;
  batchOutputTokens: number;

  standardProcessingCost: number;
  batchProcessingCost: number;

  originalMonthlyCost: number;
  optimizedMonthlyCost: number;

  monthlySavings: number;
  annualSavings: number;
  savingsPercent: number;

  assumptions: string[];
  reason: string;
}

export function optimizeBatch(
  workload: Workload
): BatchOptimizationResult {

  if (
    !Number.isFinite(workload.batchablePercent) ||
    workload.batchablePercent < 0 ||
    workload.batchablePercent > 100
  ) {
    throw new Error(
      "Batchable percentage must be between 0 and 100."
    );
  }

  const { model, tokenPricing } =
    resolvePricing(workload);

  const monthlyInputTokens =
    workload.monthlyRequests * workload.inputTokens;

  const monthlyOutputTokens =
    workload.monthlyRequests * workload.outputTokens;

  const originalMonthlyCost =
    (monthlyInputTokens / TOKENS_PER_MILLION) *
      tokenPricing.input +
    (monthlyOutputTokens / TOKENS_PER_MILLION) *
      tokenPricing.output;

  // Return the original cost when optimization
  // is unsupported or does not provide savings.

  const noOptimization = (
    reason: string
  ): BatchOptimizationResult => ({
    modelId: model.id,
    applied: false,

    monthlyRequests: workload.monthlyRequests,
    standardRequests: workload.monthlyRequests,
    batchRequests: 0,

    standardInputTokens: monthlyInputTokens,
    standardOutputTokens: monthlyOutputTokens,

    batchInputTokens: 0,
    batchOutputTokens: 0,

    standardProcessingCost: originalMonthlyCost,
    batchProcessingCost: 0,

    originalMonthlyCost,
    optimizedMonthlyCost: originalMonthlyCost,

    monthlySavings: 0,
    annualSavings: 0,
    savingsPercent: 0,

    assumptions: [],
    reason,
  });

  const batch = tokenPricing.batch;

  // Check whether batch pricing is available.

  if (!batch) {
    return noOptimization(
      "Batch processing pricing is unavailable for this model."
    );
  }

  if (
    workload.batchablePercent === 0 ||
    workload.monthlyRequests <= 0
  ) {
    return noOptimization(
      "No requests are eligible for batch processing."
    );
  }

  // Only recommend batch processing when the
  // documented completion window fits the workload.

  if (batch.completionWindowHours === null) {
    return noOptimization(
      "The provider's batch completion window is unverified."
    );
  }

  if (
    !Number.isFinite(batch.completionWindowHours) ||
    batch.completionWindowHours <= 0 ||
    batch.completionWindowHours >
      MAX_BATCH_COMPLETION_HOURS
  ) {
    return noOptimization(
      "The batch completion window does not satisfy the 24-hour workload requirement."
    );
  }

  // Split requests into two independent groups.

  const batchRequests = Math.floor(
    workload.monthlyRequests *
      (workload.batchablePercent / 100)
  );

  const standardRequests =
    workload.monthlyRequests - batchRequests;

  if (batchRequests === 0) {
    return noOptimization(
      "No complete requests qualify for batch processing."
    );
  }

  // Calculate token volumes for standard requests.

  const standardInputTokens =
    standardRequests * workload.inputTokens;

  const standardOutputTokens =
    standardRequests * workload.outputTokens;

  // Calculate token volumes for batch requests.

  const batchInputTokens =
    batchRequests * workload.inputTokens;

  const batchOutputTokens =
    batchRequests * workload.outputTokens;

  // Standard processing cost.

  const standardProcessingCost =
    (standardInputTokens / TOKENS_PER_MILLION) *
      tokenPricing.input +
    (standardOutputTokens / TOKENS_PER_MILLION) *
      tokenPricing.output;

  // Batch processing cost.

  const batchProcessingCost =
    (batchInputTokens / TOKENS_PER_MILLION) *
      batch.input +
    (batchOutputTokens / TOKENS_PER_MILLION) *
      batch.output;

  const optimizedMonthlyCost =
    standardProcessingCost + batchProcessingCost;

  const monthlySavings =
    originalMonthlyCost - optimizedMonthlyCost;

  // Never recommend a cost-increasing strategy.

  if (monthlySavings <= 0) {
    return noOptimization(
      "Batch processing does not reduce estimated costs."
    );
  }

  return {
    modelId: model.id,
    applied: true,

    monthlyRequests: workload.monthlyRequests,
    standardRequests,
    batchRequests,

    standardInputTokens,
    standardOutputTokens,

    batchInputTokens,
    batchOutputTokens,

    standardProcessingCost,
    batchProcessingCost,

    originalMonthlyCost,
    optimizedMonthlyCost,

    monthlySavings,
    annualSavings: monthlySavings * 12,

    savingsPercent:
      originalMonthlyCost > 0
        ? (monthlySavings / originalMonthlyCost) * 100
        : 0,

    assumptions: [
      `${workload.batchablePercent}% of requests can be processed asynchronously.`,
      `Provider batch completion window: ${batch.completionWindowHours} hours.`,
      "Batch requests use the provider's documented batch token prices.",
      "Standard and batch requests have identical average token usage.",
      "Caching discounts are not included in this standalone calculation.",
    ],

    reason:
      "Non-urgent requests can use lower-priced asynchronous batch processing.",
  };
}
