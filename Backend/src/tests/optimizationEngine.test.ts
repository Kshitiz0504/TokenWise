
import {
  describe,
  expect,
  it,
  vi,
  beforeEach,
} from "vitest";

import {
  optimizeWorkload,
  optimizeAllWorkloads,
} from "../engine/optimizationEngine.js";

import { optimizeCaching } from "../engine/cacheOptimizer.js";
import { optimizeBatch } from "../engine/batchOptimizer.js";
import { calculateBaselineCost } from "../engine/baselineCalculator.js";

import { modelCatalog } from "../data/modelCatalog.js";
import { resolvePricing } from "../engine/pricingResolver.js";

import type { Workload } from "../types/workload.types.js";
import type {
  LLMModel,
  TokenPricing,
} from "../types/model.types.js";

// ==========================================
// MOCK PRICING RESOLVER
// ==========================================

vi.mock(
  "../engine/pricingResolver.js",
  async (importOriginal) => {
    const actual = await importOriginal<
      typeof import("../engine/pricingResolver.js")
    >();

    return {
      ...actual,
      resolvePricing: vi.fn(actual.resolvePricing),
    };
  }
);

const mockedResolvePricing =
  vi.mocked(resolvePricing);

// ==========================================
// TEST WORKLOAD
// ==========================================

const baseWorkload: Workload = {
  id: "optimization-test-1",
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
// CONTROLLED PRICING
// ==========================================

const testPricing: TokenPricing = {
  input: 2,
  output: 10,

  cache: {
    read: 0.1,
    writeShort: null,
    writeLong: null,

    shortRetentionMinutes: 30,
    longRetentionMinutes: null,

    storagePerMillionTokensPerHour: null,
    minCacheableTokens: 1000,

    mode: "implicit",
  },

  batch: {
    input: 1,
    output: 5,

    cache: null,
    completionWindowHours: 24,
  },
};

const testModel: LLMModel = {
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

  pricing: testPricing,

  sourceUrl: "https://example.com",
  lastVerified: "2026-12-19",

  pricingNotes: [],
};

// ==========================================
// MOCK HELPER
// ==========================================

function mockPricing(
  pricing: TokenPricing = testPricing
): void {

  mockedResolvePricing.mockReturnValue({
    model: {
      ...testModel,
      pricing,
    },

    tokenPricing: pricing,

    appliedPricing: {
      inputPricePerMillion: pricing.input,
      outputPricePerMillion: pricing.output,

      pricingType: "standard",

      sourceUrl: testModel.sourceUrl,
      lastVerified: testModel.lastVerified,
    },
  });
}

// ==========================================
// CONTROLLED OPTIMIZATION TESTS
// ==========================================

describe("Combined Optimization Engine", () => {

  beforeEach(() => {
    vi.clearAllMocks();
    mockPricing();
  });

  it("calculates the original baseline correctly", () => {

    const result = optimizeWorkload(
      baseWorkload,
      []
    );

    expect(result.originalMonthlyCost)
      .toBeCloseTo(900);
  });

  it("combines batch processing and caching correctly", () => {

    const result = optimizeWorkload(
      baseWorkload,
      []
    );

    expect(result.strategy)
      .toBe("keep_current");

    expect(result.optimizedMonthlyCost)
      .toBeCloseTo(658.6);

    expect(result.monthlySavings)
      .toBeCloseTo(241.4);

    expect(result.annualSavings)
      .toBeCloseTo(2896.8);
  });

  it("calculates the individual savings breakdown correctly", () => {

    const result = optimizeWorkload(
      baseWorkload,
      []
    );

    expect(result.savingsBreakdown.batch)
      .toBeCloseTo(135);

    expect(result.savingsBreakdown.caching)
      .toBeCloseTo(106.4);

    expect(result.savingsBreakdown.routing)
      .toBe(0);

    expect(
      result.savingsBreakdown.modelReplacement
    ).toBe(0);

    expect(result.savingsBreakdown.commitment)
      .toBe(0);
  });

  // ========================================
  // CRITICAL: NO DOUBLE COUNTING
  // ========================================

  it("does not double count caching and batch savings", () => {

    const standaloneCache =
      optimizeCaching(baseWorkload);

    const standaloneBatch =
      optimizeBatch(baseWorkload);

    // Incorrect calculation: both discounts
    // independently use the full workload.

    const naiveSavings =
      standaloneCache.monthlySavings +
      standaloneBatch.monthlySavings;

    const result = optimizeWorkload(
      baseWorkload,
      []
    );

    expect(naiveSavings)
      .toBeCloseTo(287);

    expect(result.monthlySavings)
      .toBeCloseTo(241.4);

    expect(result.monthlySavings)
      .toBeLessThan(naiveSavings);

    expect(result.optimizedMonthlyCost)
      .toBeCloseTo(658.6);

    const totalBreakdown = Object.values(
      result.savingsBreakdown
    ).reduce(
      (sum, value) => sum + value,
      0
    );

    expect(totalBreakdown)
      .toBeCloseTo(result.monthlySavings, 6);

    expect(
      result.optimizedMonthlyCost +
      result.monthlySavings
    ).toBeCloseTo(
      result.originalMonthlyCost,
      6
    );
  });

  it("applies caching only to non-batch requests", () => {

    const result = optimizeWorkload(
      baseWorkload,
      []
    );

    const group = result.groups[0]!;

    expect(group.standardRequests)
      .toBe(70_000);

    expect(group.batchRequests)
      .toBe(30_000);

    const standardCache = optimizeCaching({
      ...baseWorkload,

      monthlyRequests: 70_000,
      batchablePercent: 0,
    });

    expect(group.cachingSavings)
      .toBeCloseTo(
        standardCache.monthlySavings,
        6
      );
  });

  it("preserves the total number of requests", () => {

    const result = optimizeWorkload(
      baseWorkload,
      []
    );

    const totalRequests =
      result.groups.reduce(
        (sum, group) =>
          sum +
          group.standardRequests +
          group.batchRequests,
        0
      );

    expect(totalRequests)
      .toBe(baseWorkload.monthlyRequests);
  });

  it("uses caching when batch processing is unavailable", () => {

    mockPricing({
      ...testPricing,
      batch: null,
    });

    const result = optimizeWorkload(
      baseWorkload,
      []
    );

    expect(result.optimizedMonthlyCost)
      .toBeCloseTo(748);

    expect(result.savingsBreakdown.caching)
      .toBeCloseTo(152);

    expect(result.savingsBreakdown.batch)
      .toBe(0);
  });

  it("uses batch processing when caching is unavailable", () => {

    mockPricing({
      ...testPricing,
      cache: null,
    });

    const result = optimizeWorkload(
      baseWorkload,
      []
    );

    expect(result.optimizedMonthlyCost)
      .toBeCloseTo(765);

    expect(result.savingsBreakdown.batch)
      .toBeCloseTo(135);

    expect(result.savingsBreakdown.caching)
      .toBe(0);
  });

  it("preserves the baseline when no optimization is available", () => {

    mockPricing({
      ...testPricing,
      cache: null,
      batch: null,
    });

    const result = optimizeWorkload(
      baseWorkload,
      []
    );

    expect(result.originalMonthlyCost)
      .toBeCloseTo(900);

    expect(result.optimizedMonthlyCost)
      .toBeCloseTo(900);

    expect(result.monthlySavings).toBe(0);
    expect(result.savingsPercent).toBe(0);
  });

  it("does not enable fictional commitment by default", () => {

    mockPricing({
      ...testPricing,
      cache: null,
      batch: null,
    });

    const result = optimizeWorkload(
      baseWorkload,
      []
    );

    expect(result.savingsBreakdown.commitment)
      .toBe(0);

    expect(result.optimizedMonthlyCost)
      .toBeCloseTo(900);
  });

  it("supports opt-in committed capacity", () => {

    mockPricing({
      ...testPricing,
      cache: null,
      batch: null,
    });

    const result = optimizeWorkload(
      baseWorkload,
      [],
      {
        includeCommitment: true,
      }
    );

    expect(result.optimizedMonthlyCost)
      .toBeCloseTo(720);

    expect(result.savingsBreakdown.commitment)
      .toBeCloseTo(180);

    expect(result.monthlySavings)
      .toBeCloseTo(180);
  });

  it("does not stack commitment on top of batch or cache discounts", () => {

    const result = optimizeWorkload(
      baseWorkload,
      [],
      {
        includeCommitment: true,
      }
    );

    // Batch + caching is cheaper than
    // the independent commitment scenario.

    expect(result.optimizedMonthlyCost)
      .toBeCloseTo(658.6);

    expect(result.savingsBreakdown.commitment)
      .toBe(0);

    expect(result.monthlySavings)
      .toBeCloseTo(241.4);
  });

  it("selects commitment when it is the cheapest enabled scenario", () => {

    const result = optimizeWorkload(
      {
        ...baseWorkload,

        repeatedPrefixPercent: 0,
        batchablePercent: 30,
      },
      [],
      {
        includeCommitment: true,
      }
    );

    expect(result.optimizedMonthlyCost)
      .toBeCloseTo(720);

    expect(result.savingsBreakdown.commitment)
      .toBeCloseTo(180);

    expect(result.savingsBreakdown.batch)
      .toBe(0);

    expect(result.savingsBreakdown.caching)
      .toBe(0);
  });

  it("handles 100% batchable workloads without overlapping caching", () => {

    const result = optimizeWorkload(
      {
        ...baseWorkload,
        batchablePercent: 100,
      },
      []
    );

    expect(result.optimizedMonthlyCost)
      .toBeCloseTo(450);

    expect(result.savingsBreakdown.batch)
      .toBeCloseTo(450);

    expect(result.savingsBreakdown.caching)
      .toBe(0);

    expect(result.groups[0]!.standardRequests)
      .toBe(0);

    expect(result.groups[0]!.batchRequests)
      .toBe(100_000);
  });

  it("handles zero monthly requests", () => {

    const result = optimizeWorkload(
      {
        ...baseWorkload,
        monthlyRequests: 0,
      },
      []
    );

    expect(result.originalMonthlyCost).toBe(0);
    expect(result.optimizedMonthlyCost).toBe(0);
    expect(result.monthlySavings).toBe(0);
    expect(result.annualSavings).toBe(0);
    expect(result.savingsPercent).toBe(0);
  });

  it("aggregates multiple workloads correctly", () => {

    const result = optimizeAllWorkloads(
      [
        baseWorkload,
        {
          ...baseWorkload,
          id: "optimization-test-2",
          name: "Internal Assistant",
        },
      ],
      []
    );

    expect(result.totalWorkloads).toBe(2);

    expect(result.totalMonthlyRequests)
      .toBe(200_000);

    expect(result.originalMonthlyCost)
      .toBeCloseTo(1800);

    expect(result.optimizedMonthlyCost)
      .toBeCloseTo(1317.2);

    expect(result.monthlySavings)
      .toBeCloseTo(482.8);

    expect(result.annualSavings)
      .toBeCloseTo(5793.6);
  });

  it("reconciles the aggregate savings breakdown", () => {

    const result = optimizeAllWorkloads(
      [
        baseWorkload,
        {
          ...baseWorkload,
          id: "optimization-test-2",
          monthlyRequests: 200_000,
        },
      ],
      []
    );

    const totalBreakdown = Object.values(
      result.savingsBreakdown
    ).reduce(
      (sum, value) => sum + value,
      0
    );

    expect(totalBreakdown)
      .toBeCloseTo(result.monthlySavings, 6);

    expect(
      result.originalAnnualCost -
      result.optimizedAnnualCost
    ).toBeCloseTo(result.annualSavings, 6);
  });

  it("handles an empty workload list", () => {

    const result = optimizeAllWorkloads(
      [],
      []
    );

    expect(result.totalWorkloads).toBe(0);
    expect(result.totalMonthlyRequests).toBe(0);
    expect(result.originalMonthlyCost).toBe(0);
    expect(result.optimizedMonthlyCost).toBe(0);
    expect(result.monthlySavings).toBe(0);
    expect(result.savingsPercent).toBe(0);
    expect(result.workloads).toEqual([]);
  });

  it("recommends consultation for savings above $1000", () => {

    const result = optimizeAllWorkloads(
      [
        {
          ...baseWorkload,
          monthlyRequests: 1_000_000,
        },
      ],
      []
    );

    expect(result.monthlySavings)
      .toBeGreaterThan(1000);

    expect(result.callToAction)
      .toBe("book_consultation");
  });

  it("recommends price alerts for savings below $50", () => {

    const result = optimizeAllWorkloads(
      [
        {
          ...baseWorkload,
          monthlyRequests: 1000,
        },
      ],
      []
    );

    expect(result.monthlySavings)
      .toBeLessThan(50);

    expect(result.callToAction)
      .toBe("price_alert");
  });

  it("recommends viewing results for moderate savings", () => {

    const result = optimizeAllWorkloads(
      [baseWorkload],
      []
    );

    expect(result.callToAction)
      .toBe("view_recommendations");
  });
});

// ==========================================
// REAL CATALOG INTEGRATION TESTS
// ==========================================

describe("Optimization Engine Catalog Integration", () => {

  const catalogWorkload: Workload = {
    ...baseWorkload,
    modelId: "gpt-6.2-sol",
  };

  beforeEach(async () => {

    const actual = await vi.importActual<
      typeof import("../engine/pricingResolver.js")
    >("../engine/pricingResolver.js");

    mockedResolvePricing.mockImplementation(
      actual.resolvePricing
    );
  });

  it("optimizes workloads using the actual model catalog", () => {

    const result = optimizeWorkload(
      catalogWorkload,
      modelCatalog
    );

    expect(result.originalMonthlyCost)
      .toBeGreaterThan(0);

    expect(result.optimizedMonthlyCost)
      .toBeLessThanOrEqual(
        result.originalMonthlyCost
      );

    expect(result.monthlySavings)
      .toBeGreaterThan(0);
  });

  it("returns at most three model recommendations", () => {

    const result = optimizeWorkload(
      catalogWorkload,
      modelCatalog
    );

    expect(result.recommendations.length)
      .toBeLessThanOrEqual(3);

    expect(result.recommendations.length)
      .toBeGreaterThan(0);
  });

  it("does not combine full replacement and routing savings", () => {

    const result = optimizeWorkload(
      catalogWorkload,
      modelCatalog
    );

    expect(
      result.savingsBreakdown.modelReplacement > 0 &&
      result.savingsBreakdown.routing > 0
    ).toBe(false);
  });

  it("preserves the actual baseline cost", () => {

    const baseline =
      calculateBaselineCost(catalogWorkload);

    const result = optimizeWorkload(
      catalogWorkload,
      modelCatalog
    );

    expect(result.originalMonthlyCost)
      .toBeCloseTo(baseline.monthlyCost, 6);
  });

  it("reconciles savings across real catalog strategies", () => {

    const result = optimizeWorkload(
      catalogWorkload,
      modelCatalog
    );

    const totalBreakdown = Object.values(
      result.savingsBreakdown
    ).reduce(
      (sum, value) => sum + value,
      0
    );

    expect(totalBreakdown)
      .toBeCloseTo(result.monthlySavings, 6);

    expect(
      result.optimizedMonthlyCost +
      result.monthlySavings
    ).toBeCloseTo(
      result.originalMonthlyCost,
      6
    );
  });
});
