
import { describe, it, expect } from "vitest";

import {
  recommendModels,
  recommendAllWorkloads,
} from "../engine/recommendationEngine.js";

import {
  calculateBaselineCost,
} from "../engine/baselineCalculator.js";

import {
  PricingResolutionError,
} from "../engine/pricingResolver.js";

import {
  compareModels,
} from "../engine/modelComparison.js";

import {
  getModelById,
} from "../data/modelCatalog.js";

import type {
  Workload,
} from "../types/workload.types.js";

import type {
  LLMModel,
} from "../types/model.types.js";

const workload: Workload = {
  id: "integration-workload",
  name: "Customer Support Chatbot",

  modelId: "gpt-6.2-sol",

  monthlyRequests: 100000,

  inputTokens: 2000,
  outputTokens: 500,

  taskType: "chat",
  qualityRequirement: "good_enough",

  repeatedPrefixPercent: 40,
  batchablePercent: 30,
};

// Create a synthetic candidate for error handling.
// This is not a real provider model.
function createUnknownModel(): LLMModel {
  return {
    id: "nonexistent-test-model",
    apiModelId: "nonexistent-test-model",
    name: "Unknown Test Model",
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
  };
}

describe("Recommendation engine integration", () => {
  it("uses actual baseline pricing", () => {
    const baseline =
      calculateBaselineCost(workload);

    const result = recommendModels(
      workload,
      []
    );

    expect(result.currentMonthlyCost)
      .toBeCloseTo(baseline.monthlyCost);

    expect(result.currentMonthlyCost)
      .toBeGreaterThan(0);
  });

  it("returns no recommendation when no alternatives exist", () => {
    const result = recommendModels(
      workload,
      []
    );

    expect(result.recommendations).toEqual([]);
    expect(result.bestRecommendation).toBeNull();
  });

  it("excludes the current model from recommendations", () => {
    const model = getModelById(workload.modelId);

    expect(model).toBeDefined();

    if (!model) {
      throw new Error("Test model not found");
    }

    const result = recommendModels(
      workload,
      [model]
    );

    expect(result.recommendations).toEqual([]);
    expect(result.eligibleModelCount).toBe(0);
  });

  it("skips alternatives with unresolved pricing", () => {
    const result = recommendModels(
      workload,
      [createUnknownModel()]
    );

    expect(result.recommendations).toEqual([]);
    expect(result.bestRecommendation).toBeNull();
  });

  it("rejects an unknown current model", () => {
    const invalidWorkload: Workload = {
      ...workload,
      modelId: "invalid-current-model",
    };

    expect(() =>
      recommendModels(invalidWorkload, [])
    ).toThrow(PricingResolutionError);
  });

  it("processes multiple workloads independently", () => {
    const secondWorkload: Workload = {
      ...workload,
      id: "workload-2",
      monthlyRequests: 200000,
    };

    const results = recommendAllWorkloads(
      [workload, secondWorkload],
      []
    );

    expect(results).toHaveLength(2);

    expect(results[1]?.currentMonthlyCost)
      .toBeCloseTo(
        results[0]!.currentMonthlyCost * 2
      );
  });

  it("handles an empty workload array", () => {
    expect(
      recommendAllWorkloads([], [])
    ).toEqual([]);
  });

  it("does not suppress unexpected programming errors", () => {
    expect(() =>
      compareModels(
        workload,
        [createUnknownModel()],
        (candidate) => {
          if (candidate.modelId === workload.modelId) {
            return 900;
          }

          throw new Error("Unexpected failure");
        }
      )
    ).toThrow("Unexpected failure");
  });
});
