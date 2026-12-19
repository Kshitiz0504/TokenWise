
import {
  describe,
  expect,
  it,
  vi,
  beforeEach,
} from "vitest";

import {
  optimizeCaching,
  DEFAULT_CACHE_HIT_RATE,
} from "../engine/cacheOptimizer.js";

import { resolvePricing } from "../engine/pricingResolver.js";

import type { Workload } from "../types/workload.types.js";
import type { CachePricing } from "../types/model.types.js";

// ==========================================
// MOCK PRICING RESOLVER
// ==========================================

vi.mock("../engine/pricingResolver.js", () => ({
  resolvePricing: vi.fn(),
}));

const mockedResolvePricing = vi.mocked(resolvePricing);

// ==========================================
// TEST WORKLOAD
// ==========================================

const baseWorkload: Workload = {
  id: "cache-test-1",
  name: "Customer Support Chatbot",
  modelId: "test-model",

  monthlyRequests: 100_000,
  inputTokens: 2_000,
  outputTokens: 500,

  taskType: "chat",
  qualityRequirement: "good_enough",

  repeatedPrefixPercent: 50,
  batchablePercent: 30,
};

// ==========================================
// MOCK CACHE PRICING
// ==========================================

const implicitCache: CachePricing = {
  read: 0.1,
  writeShort: null,
  writeLong: null,
  shortRetentionMinutes: 30,
  longRetentionMinutes: null,
  storagePerMillionTokensPerHour: null,
  minCacheableTokens: 1_000,
  mode: "implicit",
};

const explicitCache: CachePricing = {
  ...implicitCache,
  mode: "explicit",
  writeShort: 2.5,
  writeLong: 4,
  shortRetentionMinutes: 5,
  longRetentionMinutes: 60,
};

// ==========================================
// MOCK HELPER
// ==========================================

function mockPricing(
  cache: CachePricing | null
): void {
  mockedResolvePricing.mockReturnValue({
    model: {
      id: "test-model",
      name: "Test Model",
      provider: "openai",
      tier: "mid",
      apiModelId: "test-model",
      contextWindow: 128_000,
      maxOutputTokens: 16_000,
      contextPricingRules: [],
      taskTiers: {
        chat: "mid",
      },
      pricing: {
        input: 2,
        output: 10,
        cache,
        batch: null,
      },
      sourceUrl: "https://example.com",
      lastVerified: "2026-12-19",
      pricingNotes: [],
    },

    tokenPricing: {
      input: 2,
      output: 10,
      cache,
      batch: null,
    },

    appliedPricing: {
      inputPricePerMillion: 2,
      outputPricePerMillion: 10,
      pricingType: "standard",
      sourceUrl: "https://example.com",
      lastVerified: "2026-12-19",
    },
  });
}

// ==========================================
// CACHE OPTIMIZATION TESTS
// ==========================================

describe("Prompt Cache Optimizer", () => {

  beforeEach(() => {
    vi.clearAllMocks();
    mockPricing(implicitCache);
  });

  it("uses the default cache hit rate of 80%", () => {
    expect(DEFAULT_CACHE_HIT_RATE).toBe(0.8);
  });

  it("calculates implicit caching savings correctly", () => {
    const result = optimizeCaching(baseWorkload);

    expect(result.applied).toBe(true);

    expect(result.originalMonthlyCost)
      .toBeCloseTo(900);

    expect(result.cachedReadTokens)
      .toBe(80_000_000);

    expect(result.regularInputTokens)
      .toBe(120_000_000);

    expect(result.cacheWriteTokens).toBe(0);

    expect(result.optimizedMonthlyCost)
      .toBeCloseTo(748);

    expect(result.monthlySavings)
      .toBeCloseTo(152);

    expect(result.annualSavings)
      .toBeCloseTo(1824);
  });

  it("calculates explicit cache-write costs correctly", () => {
    mockPricing(explicitCache);

    const result = optimizeCaching(baseWorkload);

    expect(result.applied).toBe(true);

    expect(result.cachedReadTokens)
      .toBe(80_000_000);

    expect(result.cacheWriteTokens)
      .toBe(20_000_000);

    expect(result.regularInputTokens)
      .toBe(100_000_000);

    expect(result.optimizedMonthlyCost)
      .toBeCloseTo(758);

    expect(result.monthlySavings)
      .toBeCloseTo(142);
  });

  it("does not double count input tokens", () => {
    mockPricing(explicitCache);

    const result = optimizeCaching(baseWorkload);

    expect(result.applied).toBe(true);

    const accountedTokens =
      result.regularInputTokens +
      result.cachedReadTokens +
      result.cacheWriteTokens;

    expect(accountedTokens)
      .toBe(result.monthlyInputTokens);
  });

  it("skips models without cache pricing", () => {
    mockPricing(null);

    const result = optimizeCaching(baseWorkload);

    expect(result.applied).toBe(false);
    expect(result.monthlySavings).toBe(0);

    expect(result.optimizedMonthlyCost)
      .toBe(result.originalMonthlyCost);
  });

  it("skips workloads without repeated prefixes", () => {
    const result = optimizeCaching({
      ...baseWorkload,
      repeatedPrefixPercent: 0,
    });

    expect(result.applied).toBe(false);
    expect(result.monthlySavings).toBe(0);
  });

  it("rejects prefixes below the minimum token requirement", () => {
    const result = optimizeCaching({
      ...baseWorkload,
      repeatedPrefixPercent: 20,
    });

    expect(result.applied).toBe(false);
    expect(result.monthlySavings).toBe(0);
  });

  it("skips caching when the minimum prefix size is unknown", () => {
    mockPricing({
      ...implicitCache,
      minCacheableTokens: null,
    });

    const result = optimizeCaching(baseWorkload);

    expect(result.applied).toBe(false);
  });

  it("skips unknown caching mechanisms", () => {
    mockPricing({
      ...implicitCache,
      mode: "unknown",
    });

    const result = optimizeCaching(baseWorkload);

    expect(result.applied).toBe(false);
  });

  it("skips explicit caching without write pricing", () => {
    mockPricing({
      ...explicitCache,
      writeShort: null,
    });

    const result = optimizeCaching(baseWorkload);

    expect(result.applied).toBe(false);
  });

  it("skips explicit storage-based caching without lifetime data", () => {
    mockPricing({
      ...explicitCache,
      storagePerMillionTokensPerHour: 1,
    });

    const result = optimizeCaching(baseWorkload);

    expect(result.applied).toBe(false);
  });

  it("returns no savings when the cache hit rate is zero", () => {
    const result = optimizeCaching(baseWorkload, 0);

    expect(result.applied).toBe(false);
    expect(result.monthlySavings).toBe(0);
  });

  it("rejects invalid cache hit rates", () => {
    expect(() =>
      optimizeCaching(baseWorkload, -0.1)
    ).toThrow();

    expect(() =>
      optimizeCaching(baseWorkload, 1.1)
    ).toThrow();

    expect(() =>
      optimizeCaching(baseWorkload, NaN)
    ).toThrow();
  });

  it("does not assume cache hits for a single request", () => {
    const result = optimizeCaching(
      {
        ...baseWorkload,
        monthlyRequests: 1,
      },
      1
    );

    expect(result.applied).toBe(false);
    expect(result.cachedReadTokens).toBe(0);
  });

  it("rejects cost-increasing cache optimization", () => {
    mockPricing({
      ...explicitCache,
      read: 3,
      writeShort: 5,
    });

    const result = optimizeCaching(baseWorkload);

    expect(result.applied).toBe(false);
    expect(result.monthlySavings).toBe(0);

    expect(result.optimizedMonthlyCost)
      .toBe(result.originalMonthlyCost);
  });

  it("supports custom cache hit rates", () => {
    const result = optimizeCaching(
      baseWorkload,
      0.5
    );

    expect(result.applied).toBe(true);

    expect(result.cachedReadTokens)
      .toBe(50_000_000);

    expect(result.monthlySavings)
      .toBeCloseTo(95);
  });
});
