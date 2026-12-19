
import { resolvePricing } from "./pricingResolver.js";
import type { Workload } from "../types/workload.types.js";

const TOKENS_PER_MILLION = 1_000_000;

// Provisional assumption, not a guaranteed cache hit rate.
export const DEFAULT_CACHE_HIT_RATE = 0.8;

export interface CacheOptimizationResult {
  modelId: string;
  applied: boolean;
  monthlyInputTokens: number;
  cacheableInputTokens: number;
  cachedReadTokens: number;
  cacheWriteTokens: number;
  regularInputTokens: number;
  originalMonthlyCost: number;
  optimizedMonthlyCost: number;
  monthlySavings: number;
  annualSavings: number;
  savingsPercent: number;
  assumptions: string[];
  reason: string;
}

export function optimizeCaching(
  workload: Workload,
  cacheHitRate: number = DEFAULT_CACHE_HIT_RATE
): CacheOptimizationResult {

  if (
    !Number.isFinite(cacheHitRate) ||
    cacheHitRate < 0 ||
    cacheHitRate > 1
  ) {
    throw new Error(
      "Cache hit rate must be between 0 and 1."
    );
  }

  const { model, tokenPricing } =
    resolvePricing(workload);

  const monthlyInputTokens =
    workload.monthlyRequests * workload.inputTokens;

  const monthlyOutputTokens =
    workload.monthlyRequests * workload.outputTokens;

  const originalInputCost =
    (monthlyInputTokens / TOKENS_PER_MILLION) *
    tokenPricing.input;

  const outputCost =
    (monthlyOutputTokens / TOKENS_PER_MILLION) *
    tokenPricing.output;

  const originalMonthlyCost =
    originalInputCost + outputCost;

  const noOptimization = (
    reason: string
  ): CacheOptimizationResult => ({
    modelId: model.id,
    applied: false,
    monthlyInputTokens,
    cacheableInputTokens: 0,
    cachedReadTokens: 0,
    cacheWriteTokens: 0,
    regularInputTokens: monthlyInputTokens,
    originalMonthlyCost,
    optimizedMonthlyCost: originalMonthlyCost,
    monthlySavings: 0,
    annualSavings: 0,
    savingsPercent: 0,
    assumptions: [],
    reason,
  });

  const cache = tokenPricing.cache;

  // Model does not have documented cache pricing.
  if (!cache) {
    return noOptimization(
      "Caching pricing is unavailable for this model."
    );
  }

  if (
    workload.repeatedPrefixPercent <= 0 ||
    workload.monthlyRequests <= 0 ||
    workload.inputTokens <= 0 ||
    cacheHitRate === 0
  ) {
    return noOptimization(
      "No eligible repeated input tokens."
    );
  }

  // Avoid assuming undocumented caching behaviour.
  if (cache.mode === "unknown") {
    return noOptimization(
      "The provider's caching mechanism is unverified."
    );
  }

  const prefixRatio =
    workload.repeatedPrefixPercent / 100;

  const prefixTokensPerRequest = Math.floor(
    workload.inputTokens * prefixRatio
  );

  if (prefixTokensPerRequest <= 0) {
    return noOptimization(
      "The repeated prefix contains no cacheable tokens."
    );
  }

  // Check provider-specific minimum prefix size.
  if (cache.minCacheableTokens === null) {
    return noOptimization(
      "Minimum cacheable prefix size is unverified."
    );
  }

  if (
    prefixTokensPerRequest <
    cache.minCacheableTokens
  ) {
    return noOptimization(
      "Repeated prefix is below the provider's minimum cacheable token requirement."
    );
  }

  const cacheableInputTokens =
    workload.monthlyRequests *
    prefixTokensPerRequest;

  // Assume at least one request is a cache miss.
  const estimatedCacheHits = Math.min(
    Math.floor(
      workload.monthlyRequests * cacheHitRate
    ),
    Math.max(0, workload.monthlyRequests - 1)
  );

  const cachedReadTokens =
    estimatedCacheHits * prefixTokensPerRequest;

  if (cachedReadTokens === 0) {
    return noOptimization(
      "No cache hits are expected."
    );
  }

  let cacheWriteTokens = 0;
  let cacheWriteCost = 0;

  const assumptions: string[] = [
    `Estimated cache hit rate: ${cacheHitRate * 100}%.`,
    "Repeated prefixes are assumed to be identical.",
    "Request timing is assumed to support cache reuse.",
    "Output token usage remains unchanged.",
  ];

  if (cache.mode === "explicit") {

    if (cache.writeShort === null) {
      return noOptimization(
        "Explicit cache-write pricing is unavailable."
      );
    }

    // Storage-based caching requires additional
    // information about cache lifetime.
    if (
      cache.storagePerMillionTokensPerHour !== null &&
      cache.storagePerMillionTokensPerHour > 0
    ) {
      return noOptimization(
        "Storage-based caching requires a verified cache lifetime."
      );
    }

    cacheWriteTokens =
      cacheableInputTokens - cachedReadTokens;

    cacheWriteCost =
      (cacheWriteTokens / TOKENS_PER_MILLION) *
      cache.writeShort;

    assumptions.push(
      "Short-retention cache-write pricing is used."
    );

  } else {

    // For implicit caching, misses are charged
    // at the standard input token price.
    assumptions.push(
      "Implicit caching is used without separate write or storage charges."
    );
  }

  const regularInputTokens =
    monthlyInputTokens -
    cachedReadTokens -
    cacheWriteTokens;

  const regularInputCost =
    (regularInputTokens / TOKENS_PER_MILLION) *
    tokenPricing.input;

  const cachedReadCost =
    (cachedReadTokens / TOKENS_PER_MILLION) *
    cache.read;

  const optimizedMonthlyCost =
    regularInputCost +
    cachedReadCost +
    cacheWriteCost +
    outputCost;

  const monthlySavings =
    originalMonthlyCost - optimizedMonthlyCost;

  // Never recommend a cost-increasing optimization.
  if (monthlySavings <= 0) {
    return noOptimization(
      "Caching does not reduce estimated costs."
    );
  }

  return {
    modelId: model.id,
    applied: true,
    monthlyInputTokens,
    cacheableInputTokens,
    cachedReadTokens,
    cacheWriteTokens,
    regularInputTokens,
    originalMonthlyCost,
    optimizedMonthlyCost,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    savingsPercent:
      originalMonthlyCost > 0
        ? (monthlySavings / originalMonthlyCost) * 100
        : 0,
    assumptions,
    reason:
      "Repeated input prefixes can be processed using lower cached-input prices.",
  };
}
