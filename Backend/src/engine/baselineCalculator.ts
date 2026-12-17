
import { resolvePricing } from "./pricingResolver.js";

import type { Workload } from "../types/workload.types.js";

import type {
  BaselineWorkloadCost,
  BaselineSummary,
} from "../types/cost.types.js";

const TOKENS_PER_MILLION = 1_000_000;
const MONTHS_PER_YEAR = 12;

// Calculate the standard cost of one workload.
export function calculateBaselineCost(
  workload: Workload
): BaselineWorkloadCost {
  const { model, appliedPricing } =
    resolvePricing(workload);

  const monthlyInputTokens =
    workload.monthlyRequests * workload.inputTokens;

  const monthlyOutputTokens =
    workload.monthlyRequests * workload.outputTokens;

  const monthlyTotalTokens =
    monthlyInputTokens + monthlyOutputTokens;

  const monthlyInputCost =
    (monthlyInputTokens / TOKENS_PER_MILLION) *
    appliedPricing.inputPricePerMillion;

  const monthlyOutputCost =
    (monthlyOutputTokens / TOKENS_PER_MILLION) *
    appliedPricing.outputPricePerMillion;

  const monthlyCost =
    monthlyInputCost + monthlyOutputCost;

  const annualCost =
    monthlyCost * MONTHS_PER_YEAR;

  return {
    workloadId: workload.id,
    workloadName: workload.name,

    modelId: model.id,
    modelName: model.name,

    monthlyRequests: workload.monthlyRequests,

    monthlyInputTokens,
    monthlyOutputTokens,
    monthlyTotalTokens,

    pricing: appliedPricing,

    monthlyInputCost,
    monthlyOutputCost,

    monthlyCost,
    annualCost,
  };
}

// Calculate the combined cost of multiple workloads.
export function calculateBaselineSummary(
  workloads: Workload[]
): BaselineSummary {
  const results = workloads.map(
    calculateBaselineCost
  );

  const totals = results.reduce(
    (acc, result) => ({
      totalMonthlyRequests:
        acc.totalMonthlyRequests +
        result.monthlyRequests,

      totalMonthlyInputTokens:
        acc.totalMonthlyInputTokens +
        result.monthlyInputTokens,

      totalMonthlyOutputTokens:
        acc.totalMonthlyOutputTokens +
        result.monthlyOutputTokens,

      totalMonthlyInputCost:
        acc.totalMonthlyInputCost +
        result.monthlyInputCost,

      totalMonthlyOutputCost:
        acc.totalMonthlyOutputCost +
        result.monthlyOutputCost,

      totalMonthlyCost:
        acc.totalMonthlyCost +
        result.monthlyCost,
    }),
    {
      totalMonthlyRequests: 0,
      totalMonthlyInputTokens: 0,
      totalMonthlyOutputTokens: 0,
      totalMonthlyInputCost: 0,
      totalMonthlyOutputCost: 0,
      totalMonthlyCost: 0,
    }
  );

  return {
    currency: "USD",

    totalWorkloads: results.length,

    ...totals,

    totalAnnualCost:
      totals.totalMonthlyCost * MONTHS_PER_YEAR,

    workloads: results,
  };
}
