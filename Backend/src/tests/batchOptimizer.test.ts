
import {
  describe,
  expect,
  it,
  vi,
  beforeEach,
} from "vitest";

import { optimizeBatch } from "../engine/batchOptimizer.js";
import { resolvePricing } from "../engine/pricingResolver.js";

import type { Workload } from "../types/workload.types.js";
import type { BatchPricing } from "../types/model.types.js";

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
  id: "batch-test-1",
  name: "Customer Support Chatbot",
  modelId: "test-model",

  monthlyRequests: 100_000,
  inputTokens: 2_000,
  outputTokens: 500,

  taskType: "chat",
  qualityRequirement: "good_enough",

  repeatedPrefixPercent: 40,
  batchablePercent: 30,
};

// ==========================================
// MOCK BATCH PRICING
// ==========================================

const defaultBatchPricing: BatchPricing = {
  input: 1,
  output: 5,
  cache: null,
  completionWindowHours: 24,
};

// ==========================================
// MOCK HELPER
// ==========================================

function mockPricing(
  batch: BatchPricing | null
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
        cache: null,
        batch,
      },

      sourceUrl: "https://example.com",
      lastVerified: "2026-12-19",
      pricingNotes: [],
    },

    tokenPricing: {
      input: 2,
      output: 10,
      cache: null,
      batch,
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
// BATCH OPTIMIZATION TESTS
// ==========================================

describe("Batch Optimizer", () => {

  beforeEach(() => {
    vi.clearAllMocks();
    mockPricing(defaultBatchPricing);
  });

  it("calculates partial batch optimization correctly", () => {
    const result = optimizeBatch(baseWorkload);

    expect(result.applied).toBe(true);

    expect(result.originalMonthlyCost)
      .toBeCloseTo(900);

    expect(result.standardRequests)
      .toBe(70_000);

    expect(result.batchRequests)
      .toBe(30_000);

    expect(result.standardProcessingCost)
      .toBeCloseTo(630);

    expect(result.batchProcessingCost)
      .toBeCloseTo(135);

    expect(result.optimizedMonthlyCost)
      .toBeCloseTo(765);

    expect(result.monthlySavings)
      .toBeCloseTo(135);

    expect(result.annualSavings)
      .toBeCloseTo(1620);

    expect(result.savingsPercent)
      .toBeCloseTo(15);
  });

  it("supports 100% batchable workloads", () => {
    const result = optimizeBatch({
      ...baseWorkload,
      batchablePercent: 100,
    });

    expect(result.applied).toBe(true);
    expect(result.standardRequests).toBe(0);
    expect(result.batchRequests).toBe(100_000);

    expect(result.optimizedMonthlyCost)
      .toBeCloseTo(450);

    expect(result.monthlySavings)
      .toBeCloseTo(450);

    expect(result.savingsPercent)
      .toBeCloseTo(50);
  });

  it("returns original cost for 0% batchable workloads", () => {
    const result = optimizeBatch({
      ...baseWorkload,
      batchablePercent: 0,
    });

    expect(result.applied).toBe(false);
    expect(result.batchRequests).toBe(0);
    expect(result.monthlySavings).toBe(0);

    expect(result.optimizedMonthlyCost)
      .toBeCloseTo(900);
  });

  it("skips models without batch pricing", () => {
    mockPricing(null);

    const result = optimizeBatch(baseWorkload);

    expect(result.applied).toBe(false);
    expect(result.monthlySavings).toBe(0);

    expect(result.optimizedMonthlyCost)
      .toBe(result.originalMonthlyCost);
  });

  it("skips unknown batch completion windows", () => {
    mockPricing({
      ...defaultBatchPricing,
      completionWindowHours: null,
    });

    const result = optimizeBatch(baseWorkload);

    expect(result.applied).toBe(false);
    expect(result.monthlySavings).toBe(0);
  });

  it("rejects batch completion windows exceeding 24 hours", () => {
    mockPricing({
      ...defaultBatchPricing,
      completionWindowHours: 48,
    });

    const result = optimizeBatch(baseWorkload);

    expect(result.applied).toBe(false);
    expect(result.monthlySavings).toBe(0);
  });

  it("accepts shorter batch completion windows", () => {
    mockPricing({
      ...defaultBatchPricing,
      completionWindowHours: 12,
    });

    const result = optimizeBatch(baseWorkload);

    expect(result.applied).toBe(true);
    expect(result.monthlySavings).toBeCloseTo(135);
  });

  it("rejects invalid batch completion windows", () => {
    for (const hours of [0, -1, NaN, Infinity]) {
      mockPricing({
        ...defaultBatchPricing,
        completionWindowHours: hours,
      });

      const result = optimizeBatch(baseWorkload);

      expect(result.applied).toBe(false);
    }
  });

  it("does not double count requests", () => {
    const result = optimizeBatch(baseWorkload);

    expect(result.applied).toBe(true);

    expect(
      result.standardRequests +
      result.batchRequests
    ).toBe(baseWorkload.monthlyRequests);
  });

  it("does not double count input tokens", () => {
    const result = optimizeBatch(baseWorkload);

    const totalInputTokens =
      baseWorkload.monthlyRequests *
      baseWorkload.inputTokens;

    expect(
      result.standardInputTokens +
      result.batchInputTokens
    ).toBe(totalInputTokens);
  });

  it("does not double count output tokens", () => {
    const result = optimizeBatch(baseWorkload);

    const totalOutputTokens =
      baseWorkload.monthlyRequests *
      baseWorkload.outputTokens;

    expect(
      result.standardOutputTokens +
      result.batchOutputTokens
    ).toBe(totalOutputTokens);
  });

  it("rejects invalid batchable percentages", () => {
    for (const percent of [-10, 110, NaN, Infinity]) {
      expect(() =>
        optimizeBatch({
          ...baseWorkload,
          batchablePercent: percent,
        })
      ).toThrow();
    }
  });

  it("rejects cost-increasing batch strategies", () => {
    mockPricing({
      ...defaultBatchPricing,
      input: 3,
      output: 15,
    });

    const result = optimizeBatch(baseWorkload);

    expect(result.applied).toBe(false);
    expect(result.monthlySavings).toBe(0);

    expect(result.optimizedMonthlyCost)
      .toBe(result.originalMonthlyCost);
  });

  it("rejects batch pricing that provides no savings", () => {
    mockPricing({
      ...defaultBatchPricing,
      input: 2,
      output: 10,
    });

    const result = optimizeBatch(baseWorkload);

    expect(result.applied).toBe(false);
    expect(result.monthlySavings).toBe(0);
  });

  it("handles zero monthly requests", () => {
    const result = optimizeBatch({
      ...baseWorkload,
      monthlyRequests: 0,
    });

    expect(result.applied).toBe(false);
    expect(result.originalMonthlyCost).toBe(0);
    expect(result.optimizedMonthlyCost).toBe(0);
    expect(result.savingsPercent).toBe(0);
  });

  it("rounds batch requests down to whole requests", () => {
    const result = optimizeBatch({
      ...baseWorkload,
      monthlyRequests: 7,
      batchablePercent: 50,
    });

    expect(result.applied).toBe(true);
    expect(result.batchRequests).toBe(3);
    expect(result.standardRequests).toBe(4);
  });

  it("skips workloads with no complete batchable requests", () => {
    const result = optimizeBatch({
      ...baseWorkload,
      monthlyRequests: 1,
      batchablePercent: 30,
    });

    expect(result.applied).toBe(false);
    expect(result.batchRequests).toBe(0);
    expect(result.monthlySavings).toBe(0);
  });

  it("uses actual provider pricing instead of a fixed discount", () => {
    mockPricing({
      ...defaultBatchPricing,
      input: 1.5,
      output: 8,
    });

    const result = optimizeBatch(baseWorkload);

    expect(result.applied).toBe(true);

    expect(result.batchProcessingCost)
      .toBeCloseTo(210);

    expect(result.optimizedMonthlyCost)
      .toBeCloseTo(840);

    expect(result.monthlySavings)
      .toBeCloseTo(60);
  });
});
