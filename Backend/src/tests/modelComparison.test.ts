
import { describe, it, expect } from "vitest";

import {
  compareModels,
} from "../engine/modelComparison.js";

import type {
  LLMModel,
} from "../types/model.types.js";

import type {
  Workload,
} from "../types/workload.types.js";

const workload: Workload = {
  id: "workload-1",
  name: "Customer Support",
  modelId: "current-model",

  monthlyRequests: 100000,

  inputTokens: 2000,
  outputTokens: 500,

  taskType: "chat",
  qualityRequirement: "good_enough",

  repeatedPrefixPercent: 40,
  batchablePercent: 30,
};

function createModel(
  id: string,
  overrides: Partial<LLMModel> = {}
): LLMModel {
  return {
    id,
    apiModelId: id,
    name: id,
    provider: "openai",
    tier: "mid",

    pricing: {
      input: 1,
      output: 2,
      cache: null,
      batch: null,
    },

    contextWindow: 128000,
    maxOutputTokens: 16000,

    contextPricingRules: [],

    taskTiers: {
      chat: "mid",
    },

    sourceUrl: "https://example.com",
    lastVerified: "2026-12-18",
    pricingNotes: [],

    ...overrides,
  };
}

// Synthetic monthly costs for isolated testing.
const costs: Record<string, number> = {
  "current-model": 900,
  "model-a": 180,
  "model-b": 350,
  "model-c": 600,
  "model-d": 700,
  "expensive-model": 1200,
  "equal-cost-model": 900,
  "invalid-model": -100,
};

function calculateCost(
  workload: Workload
): number {
  return costs[workload.modelId] ?? NaN;
}

describe("Model cost comparison", () => {
  it("calculates monthly savings correctly", () => {
    const result = compareModels(
      workload,
      [createModel("model-a")],
      calculateCost
    );

    expect(
      result.bestRecommendation?.monthlySavings
    ).toBe(720);
  });

  it("calculates annual savings correctly", () => {
    const result = compareModels(
      workload,
      [createModel("model-a")],
      calculateCost
    );

    expect(
      result.bestRecommendation?.annualSavings
    ).toBe(8640);
  });

  it("calculates savings percentage correctly", () => {
    const result = compareModels(
      workload,
      [createModel("model-a")],
      calculateCost
    );

    expect(
      result.bestRecommendation?.savingsPercent
    ).toBeCloseTo(80);
  });

  it("ranks models by highest savings", () => {
    const result = compareModels(
      workload,
      [
        createModel("model-c"),
        createModel("model-a"),
        createModel("model-b"),
      ],
      calculateCost
    );

    expect(
      result.recommendations.map(
        (model) => model.modelId
      )
    ).toEqual([
      "model-a",
      "model-b",
      "model-c",
    ]);
  });

  it("returns a maximum of three recommendations", () => {
    const result = compareModels(
      workload,
      [
        createModel("model-a"),
        createModel("model-b"),
        createModel("model-c"),
        createModel("model-d"),
      ],
      calculateCost
    );

    expect(result.recommendations).toHaveLength(3);
  });

  it("excludes more expensive models", () => {
    const result = compareModels(
      workload,
      [createModel("expensive-model")],
      calculateCost
    );

    expect(result.recommendations).toEqual([]);
  });

  it("excludes equally priced models", () => {
    const result = compareModels(
      workload,
      [createModel("equal-cost-model")],
      calculateCost
    );

    expect(result.bestRecommendation).toBeNull();
  });

  it("excludes models with insufficient quality", () => {
    const result = compareModels(
      workload,
      [
        createModel("model-a", {
          taskTiers: { chat: "small" },
        }),
      ],
      calculateCost
    );

    expect(result.recommendations).toEqual([]);
  });

  it("excludes models with invalid calculated costs", () => {
    const result = compareModels(
      workload,
      [createModel("invalid-model")],
      calculateCost
    );

    expect(result.recommendations).toEqual([]);
  });

  it("handles a zero-cost current workload", () => {
    const result = compareModels(
      workload,
      [createModel("model-a")],
      () => 0
    );

    expect(result.recommendations).toEqual([]);
    expect(result.bestRecommendation).toBeNull();
  });

  it("rejects invalid baseline expenditure", () => {
    expect(() =>
      compareModels(
        workload,
        [],
        () => NaN
      )
    ).toThrow("Invalid current monthly cost");
  });

  it("does not mutate the original workload", () => {
    compareModels(
      workload,
      [createModel("model-a")],
      calculateCost
    );

    expect(workload.modelId).toBe("current-model");
  });
});
