
import { calculateBaselineCost } from "./baselineCalculator.js";
import { recommendModels } from "./recommendationEngine.js";
import { optimizeCaching } from "./cacheOptimizer.js";
import { optimizeBatch } from "./batchOptimizer.js";
import { optimizeRouting } from "./routingOptimizer.js";
import { optimizeCommitment } from "./commitmentOptimizer.js";

import type { LLMModel } from "../types/model.types.js";
import type { Workload } from "../types/workload.types.js";
import type { ModelRecommendation } from "../types/recommendation.types.js";

// ==========================================
// TYPES
// ==========================================

export type OptimizationStrategy =
  | "keep_current"
  | "model_replacement"
  | "model_routing";

export interface SavingsBreakdown {
  modelReplacement: number;
  routing: number;
  caching: number;
  batch: number;
  commitment: number;
}

export interface OptimizationOptions {
  includeCommitment?: boolean;
}

export interface OptimizedWorkloadGroup {
  modelId: string;
  modelName: string;

  monthlyRequests: number;
  standardRequests: number;
  batchRequests: number;

  baselineMonthlyCost: number;
  optimizedMonthlyCost: number;

  cachingSavings: number;
  batchSavings: number;
  commitmentSavings: number;

  assumptions: string[];
}

export interface WorkloadOptimizationResult {
  workloadId: string;
  workloadName: string;

  originalModelId: string;
  originalModelName: string;

  strategy: OptimizationStrategy;

  originalMonthlyCost: number;
  optimizedMonthlyCost: number;

  monthlySavings: number;
  annualSavings: number;
  savingsPercent: number;

  savingsBreakdown: SavingsBreakdown;

  recommendations: ModelRecommendation[];
  groups: OptimizedWorkloadGroup[];

  assumptions: string[];
  reason: string;
}

export interface OptimizationSummary {
  currency: "USD";

  totalWorkloads: number;
  totalMonthlyRequests: number;

  originalMonthlyCost: number;
  optimizedMonthlyCost: number;

  originalAnnualCost: number;
  optimizedAnnualCost: number;

  monthlySavings: number;
  annualSavings: number;
  savingsPercent: number;

  savingsBreakdown: SavingsBreakdown;

  workloads: WorkloadOptimizationResult[];

  callToAction:
    | "book_consultation"
    | "price_alert"
    | "view_recommendations";
}

// ==========================================
// INTERNAL STRATEGY TYPES
// ==========================================

interface StrategyCandidate {
  strategy: OptimizationStrategy;
  workloads: Workload[];
  reason: string;
  assumptions: string[];
}

interface EvaluatedStrategy {
  strategy: OptimizationStrategy;
  groups: OptimizedWorkloadGroup[];
  optimizedMonthlyCost: number;
  savingsBreakdown: SavingsBreakdown;
  assumptions: string[];
  reason: string;
}

// ==========================================
// HELPERS
// ==========================================

function createEmptyBreakdown(): SavingsBreakdown {
  return {
    modelReplacement: 0,
    routing: 0,
    caching: 0,
    batch: 0,
    commitment: 0,
  };
}

function uniqueAssumptions(
  assumptions: string[]
): string[] {
  return [...new Set(assumptions)];
}

// ==========================================
// OPTIMIZE A SINGLE MODEL GROUP
// ==========================================

function optimizeWorkloadGroup(
  workload: Workload,
  includeCommitment: boolean
): OptimizedWorkloadGroup {

  const baseline = calculateBaselineCost(workload);

  // ----------------------------------------
  // Strategy A: Caching only
  // ----------------------------------------

  const cacheOnly = optimizeCaching(workload);

  let bestGroup: OptimizedWorkloadGroup = {
    modelId: baseline.modelId,
    modelName: baseline.modelName,

    monthlyRequests: workload.monthlyRequests,
    standardRequests: workload.monthlyRequests,
    batchRequests: 0,

    baselineMonthlyCost: baseline.monthlyCost,
    optimizedMonthlyCost:
      cacheOnly.optimizedMonthlyCost,

    cachingSavings: cacheOnly.monthlySavings,
    batchSavings: 0,
    commitmentSavings: 0,

    assumptions: cacheOnly.assumptions,
  };

  // ----------------------------------------
  // Strategy B: Batch + standard caching
  // ----------------------------------------

  const batchResult = optimizeBatch(workload);

  if (batchResult.applied) {

    // Only non-batch requests can receive
    // caching discounts in this scenario.

    const standardWorkload: Workload = {
      ...workload,
      monthlyRequests:
        batchResult.standardRequests,
      batchablePercent: 0,
    };

    const standardCache =
      optimizeCaching(standardWorkload);

    const combinedCost =
      standardCache.optimizedMonthlyCost +
      batchResult.batchProcessingCost;

    const batchAndCacheGroup:
      OptimizedWorkloadGroup = {

      modelId: baseline.modelId,
      modelName: baseline.modelName,

      monthlyRequests: workload.monthlyRequests,

      standardRequests:
        batchResult.standardRequests,

      batchRequests:
        batchResult.batchRequests,

      baselineMonthlyCost: baseline.monthlyCost,

      optimizedMonthlyCost: combinedCost,

      cachingSavings:
        standardCache.monthlySavings,

      batchSavings:
        batchResult.monthlySavings,

      commitmentSavings: 0,

      assumptions: [
        ...batchResult.assumptions,
        ...standardCache.assumptions,
        "Caching is applied only to non-batch requests.",
        "Batch and caching discounts are not stacked on the same requests.",
      ],
    };

    if (
      batchAndCacheGroup.optimizedMonthlyCost <
      bestGroup.optimizedMonthlyCost
    ) {
      bestGroup = batchAndCacheGroup;
    }
  }

  // ----------------------------------------
  // Strategy C: Fictional committed capacity
  // ----------------------------------------

  if (includeCommitment) {

    const commitment = optimizeCommitment(
      baseline.monthlyCost
    );

    // Commitment is an alternative to cache
    // and batch pricing, not an extra discount.

    if (
      commitment.applied &&
      commitment.optimizedMonthlyCost <
        bestGroup.optimizedMonthlyCost
    ) {
      bestGroup = {
        modelId: baseline.modelId,
        modelName: baseline.modelName,

        monthlyRequests: workload.monthlyRequests,
        standardRequests: workload.monthlyRequests,
        batchRequests: 0,

        baselineMonthlyCost: baseline.monthlyCost,

        optimizedMonthlyCost:
          commitment.optimizedMonthlyCost,

        cachingSavings: 0,
        batchSavings: 0,

        commitmentSavings:
          commitment.monthlySavings,

        assumptions: [
          ...commitment.assumptions,
          "Committed capacity is evaluated independently of batch and caching discounts.",
        ],
      };
    }
  }

  return {
    ...bestGroup,
    assumptions: uniqueAssumptions(
      bestGroup.assumptions
    ),
  };
}

// ==========================================
// EVALUATE AN ENTIRE STRATEGY
// ==========================================

function evaluateStrategy(
  candidate: StrategyCandidate,
  originalMonthlyCost: number,
  includeCommitment: boolean
): EvaluatedStrategy {

  const groups = candidate.workloads.map(
    (workload) =>
      optimizeWorkloadGroup(
        workload,
        includeCommitment
      )
  );

  const breakdown = createEmptyBreakdown();

  let strategyBaselineCost = 0;
  let optimizedMonthlyCost = 0;

  for (const group of groups) {

    strategyBaselineCost +=
      group.baselineMonthlyCost;

    optimizedMonthlyCost +=
      group.optimizedMonthlyCost;

    breakdown.caching +=
      group.cachingSavings;

    breakdown.batch +=
      group.batchSavings;

    breakdown.commitment +=
      group.commitmentSavings;
  }

  const modelSavings = Math.max(
    0,
    originalMonthlyCost -
      strategyBaselineCost
  );

  if (
    candidate.strategy === "model_replacement"
  ) {
    breakdown.modelReplacement = modelSavings;
  }

  if (
    candidate.strategy === "model_routing"
  ) {
    breakdown.routing = modelSavings;
  }

  return {
    strategy: candidate.strategy,
    groups,
    optimizedMonthlyCost,

    savingsBreakdown: breakdown,

    assumptions: uniqueAssumptions([
      ...candidate.assumptions,
      ...groups.flatMap(
        (group) => group.assumptions
      ),
    ]),

    reason: candidate.reason,
  };
}

// ==========================================
// OPTIMIZE A SINGLE WORKLOAD
// ==========================================

export function optimizeWorkload(
  workload: Workload,
  models: LLMModel[],
  options: OptimizationOptions = {}
): WorkloadOptimizationResult {

  // Fictional commitment is opt-in.

  const includeCommitment =
    options.includeCommitment ?? false;

  const baseline = calculateBaselineCost(
    workload
  );

  const originalMonthlyCost =
    baseline.monthlyCost;

  const recommendationResult =
    recommendModels(workload, models);

  const recommendations =
    recommendationResult.recommendations;

  const candidates: StrategyCandidate[] = [];

  // ----------------------------------------
  // Candidate 1: Keep the current model
  // ----------------------------------------

  candidates.push({
    strategy: "keep_current",
    workloads: [workload],

    reason:
      "Retain the current model and evaluate available pricing optimizations.",

    assumptions: [],
  });

  // ----------------------------------------
  // Candidate 2: Full model replacement
  // ----------------------------------------

  for (const recommendation of recommendations) {

    candidates.push({
      strategy: "model_replacement",

      workloads: [
        {
          ...workload,
          modelId: recommendation.modelId,
        },
      ],

      reason:
        `Replace ${baseline.modelName} with ${recommendation.modelName}.`,

      assumptions: [
        recommendation.reason,
        recommendation.tradeOff,
        "Validate model quality on representative production tasks before migration.",
      ],
    });
  }

  // ----------------------------------------
  // Candidate 3: Partial model routing
  // ----------------------------------------

  const routing = optimizeRouting(
    workload,
    models
  );

  if (
    routing.applied &&
    routing.routedModelId !== null
  ) {
    candidates.push({
      strategy: "model_routing",

      workloads: [
        {
          ...workload,

          monthlyRequests:
            routing.originalModelRequests,
        },
        {
          ...workload,

          modelId: routing.routedModelId,

          monthlyRequests:
            routing.routedModelRequests,
        },
      ],

      reason: routing.reason,

      assumptions: [
        ...routing.assumptions,
        "Batchable and repeated-prefix shares are assumed similar across routed request groups.",
      ],
    });
  }

  // ----------------------------------------
  // Evaluate every candidate
  // ----------------------------------------

  const evaluatedStrategies =
    candidates.map((candidate) =>
      evaluateStrategy(
        candidate,
        originalMonthlyCost,
        includeCommitment
      )
    );

  // Prefer lower costs. Equal-cost strategies
  // retain their original insertion order.

  evaluatedStrategies.sort(
    (a, b) =>
      a.optimizedMonthlyCost -
      b.optimizedMonthlyCost
  );

  const best = evaluatedStrategies[0]!;

  const optimizedMonthlyCost =
    best.optimizedMonthlyCost;

  const monthlySavings = Math.max(
    0,
    originalMonthlyCost -
      optimizedMonthlyCost
  );

  // ----------------------------------------
  // Validate accounting invariants
  // ----------------------------------------

  const breakdownTotal = Object.values(
    best.savingsBreakdown
  ).reduce(
    (sum, value) => sum + value,
    0
  );

  const tolerance =
    1e-8 * Math.max(1, originalMonthlyCost);

  if (
    optimizedMonthlyCost >
    originalMonthlyCost + tolerance
  ) {
    throw new Error(
      "Optimization cannot increase workload cost."
    );
  }

  if (
    Math.abs(
      breakdownTotal - monthlySavings
    ) > tolerance
  ) {
    throw new Error(
      "Savings breakdown does not reconcile with total savings."
    );
  }

  const totalGroupRequests =
    best.groups.reduce(
      (sum, group) =>
        sum + group.monthlyRequests,
      0
    );

  if (
    totalGroupRequests !==
    workload.monthlyRequests
  ) {
    throw new Error(
      "Optimized request groups do not match the original workload."
    );
  }

  // ----------------------------------------
  // Final workload report
  // ----------------------------------------

  return {
    workloadId: workload.id,
    workloadName: workload.name,

    originalModelId: baseline.modelId,
    originalModelName: baseline.modelName,

    strategy: best.strategy,

    originalMonthlyCost,
    optimizedMonthlyCost,

    monthlySavings,
    annualSavings: monthlySavings * 12,

    savingsPercent:
      originalMonthlyCost > 0
        ? (monthlySavings /
            originalMonthlyCost) * 100
        : 0,

    savingsBreakdown:
      best.savingsBreakdown,

    recommendations,
    groups: best.groups,

    assumptions: best.assumptions,

    reason:
      monthlySavings > 0
        ? best.reason
        : "No verified cost-saving strategy was found for the supplied workload.",
  };
}

// ==========================================
// OPTIMIZE MULTIPLE WORKLOADS
// ==========================================

export function optimizeAllWorkloads(
  workloads: Workload[],
  models: LLMModel[],
  options: OptimizationOptions = {}
): OptimizationSummary {

  const results = workloads.map(
    (workload) =>
      optimizeWorkload(
        workload,
        models,
        options
      )
  );

  let originalMonthlyCost = 0;
  let optimizedMonthlyCost = 0;

  const savingsBreakdown =
    createEmptyBreakdown();

  for (const result of results) {

    originalMonthlyCost +=
      result.originalMonthlyCost;

    optimizedMonthlyCost +=
      result.optimizedMonthlyCost;

    savingsBreakdown.modelReplacement +=
      result.savingsBreakdown.modelReplacement;

    savingsBreakdown.routing +=
      result.savingsBreakdown.routing;

    savingsBreakdown.caching +=
      result.savingsBreakdown.caching;

    savingsBreakdown.batch +=
      result.savingsBreakdown.batch;

    savingsBreakdown.commitment +=
      result.savingsBreakdown.commitment;
  }

  const monthlySavings = Math.max(
    0,
    originalMonthlyCost -
      optimizedMonthlyCost
  );

  const annualSavings =
    monthlySavings * 12;

  const savingsPercent =
    originalMonthlyCost > 0
      ? (monthlySavings /
          originalMonthlyCost) * 100
      : 0;

  // Product-specific call to action.

  let callToAction:
    OptimizationSummary["callToAction"] =
      "view_recommendations";

  if (monthlySavings > 1000) {
    callToAction = "book_consultation";
  } else if (monthlySavings < 50) {
    callToAction = "price_alert";
  }

  return {
    currency: "USD",

    totalWorkloads: workloads.length,

    totalMonthlyRequests:
      workloads.reduce(
        (sum, workload) =>
          sum + workload.monthlyRequests,
        0
      ),

    originalMonthlyCost,
    optimizedMonthlyCost,

    originalAnnualCost:
      originalMonthlyCost * 12,

    optimizedAnnualCost:
      optimizedMonthlyCost * 12,

    monthlySavings,
    annualSavings,
    savingsPercent,

    savingsBreakdown,

    workloads: results,

    callToAction,
  };
}
