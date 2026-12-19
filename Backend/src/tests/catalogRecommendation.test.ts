import { describe, expect, it } from "vitest";

import { modelCatalog } from "../data/modelCatalog.js";
import { modelQualityCatalog } from "../data/modelQualityCatalog.js";

import { recommendModels } from "../engine/recommendationEngine.js";
import { calculateBaselineCost } from "../engine/baselineCalculator.js";
import { getTaskTier } from "../engine/modelEligibility.js";
import { checkModelCompatibility } from "../engine/modelCompatibility.js";

import type { Workload } from "../types/workload.types.js";

const baseWorkload: Workload = {
  id: "catalog-test-1",
  name: "Customer Support Chatbot",
  modelId: "gpt-6.2-sol",

  monthlyRequests: 100_000,
  inputTokens: 2_000,
  outputTokens: 500,

  taskType: "chat",
  qualityRequirement: "good_enough",

  repeatedPrefixPercent: 40,
  batchablePercent: 30,
};

// ==========================================
// REAL CATALOG INTEGRATION TESTS
// ==========================================

describe("Real Catalog Recommendation Engine", () => {

  it("contains a quality profile for every pricing model", () => {
    expect(modelCatalog.length).toBe(21);

    for (const model of modelCatalog) {
      expect(modelQualityCatalog[model.id]).toBeDefined();
    }
  });

  it("integrates quality data into the pricing catalog", () => {
    const model = modelCatalog.find(
      (item) => item.id === "gpt-6.2-sol"
    );

    expect(model).toBeDefined();
    expect(model?.contextWindow).not.toBeNull();
    expect(model?.maxOutputTokens).not.toBeNull();
    expect(model?.taskTiers.chat).toBe("mid");
  });

  it("finds cheaper alternatives for a real workload", () => {
    const result = recommendModels(
      baseWorkload,
      modelCatalog
    );

    expect(result.recommendations.length)
      .toBeGreaterThan(0);

    expect(result.bestRecommendation)
      .not.toBeNull();

    expect(result.bestRecommendation!.monthlySavings)
      .toBeGreaterThan(0);
  });

  it("returns at most three recommendations", () => {
    const result = recommendModels(
      baseWorkload,
      modelCatalog
    );

    expect(result.recommendations.length)
      .toBeLessThanOrEqual(3);
  });

  it("sorts recommendations by monthly savings", () => {
    const result = recommendModels(
      baseWorkload,
      modelCatalog
    );

    const recommendations = result.recommendations;

    for (let i = 1; i < recommendations.length; i++) {
      expect(recommendations[i - 1].monthlySavings)
        .toBeGreaterThanOrEqual(
          recommendations[i].monthlySavings
        );
    }
  });

  it("never recommends the current model", () => {
    const result = recommendModels(
      baseWorkload,
      modelCatalog
    );

    for (const recommendation of result.recommendations) {
      expect(recommendation.modelId)
        .not.toBe(baseWorkload.modelId);
    }
  });

  it("only recommends models compatible with the workload", () => {
    const result = recommendModels(
      baseWorkload,
      modelCatalog
    );

    expect(result.recommendations.length)
      .toBeGreaterThan(0);

    for (const recommendation of result.recommendations) {
      const model = modelCatalog.find(
        (item) => item.id === recommendation.modelId
      );

      expect(model).toBeDefined();

      const compatibility = checkModelCompatibility(
        model!,
        baseWorkload
      );

      expect(compatibility.compatible).toBe(true);
    }
  });

  it("preserves frontier quality requirements", () => {
    const workload: Workload = {
      ...baseWorkload,
      modelId: "gpt-6.3-astra",
      taskType: "code_generation",
      qualityRequirement: "frontier",
    };

    const result = recommendModels(
      workload,
      modelCatalog
    );

    for (const recommendation of result.recommendations) {
      const model = modelCatalog.find(
        (item) => item.id === recommendation.modelId
      );

      expect(model).toBeDefined();

      expect(
        getTaskTier(model!, workload.taskType)
      ).toBe("frontier");
    }
  });

  it("excludes the unclassified legacy Gemini model", () => {
    const workload: Workload = {
      ...baseWorkload,
      qualityRequirement: "cheapest",
    };

    const result = recommendModels(
      workload,
      modelCatalog
    );

    expect(
      result.recommendations.some(
        (item) =>
          item.modelId === "gemini-2.5-flash-lite"
      )
    ).toBe(false);
  });

  it("calculates alternative costs and savings correctly", () => {
    const baseline = calculateBaselineCost(baseWorkload);

    const result = recommendModels(
      baseWorkload,
      modelCatalog
    );

    expect(result.recommendations.length)
      .toBeGreaterThan(0);

    for (const recommendation of result.recommendations) {
      const alternativeWorkload: Workload = {
        ...baseWorkload,
        modelId: recommendation.modelId,
      };

      const alternative = calculateBaselineCost(
        alternativeWorkload
      );

      const expectedSavings =
        baseline.monthlyCost - alternative.monthlyCost;

      expect(recommendation.alternativeMonthlyCost)
        .toBeCloseTo(alternative.monthlyCost, 6);

      expect(recommendation.monthlySavings)
        .toBeCloseTo(expectedSavings, 6);

      expect(recommendation.annualSavings)
        .toBeCloseTo(expectedSavings * 12, 6);

      expect(recommendation.savingsPercent)
        .toBeCloseTo(
          (expectedSavings / baseline.monthlyCost) * 100,
          6
        );
    }
  });

  it("rejects workloads exceeding a candidate's output limit", () => {
    const model = modelCatalog.find(
      (item) => item.id === "mistral-small-4"
    );

    expect(model).toBeDefined();

    const workload: Workload = {
      ...baseWorkload,
      outputTokens: 10_000,
    };

    const compatibility = checkModelCompatibility(
      model!,
      workload
    );

    expect(compatibility.compatible).toBe(false);
  });
});