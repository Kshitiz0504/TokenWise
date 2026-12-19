
import { describe, expect, it } from "vitest";

import {
  optimizeRouting,
  DEFAULT_ROUTING_PERCENTAGES,
} from "../engine/routingOptimizer.js";

import { calculateBaselineCost } from "../engine/baselineCalculator.js";
import { modelCatalog } from "../data/modelCatalog.js";
import { checkModelCompatibility } from "../engine/modelCompatibility.js";

import type { Workload } from "../types/workload.types.js";

// ==========================================
// TEST WORKLOAD
// ==========================================

const baseWorkload: Workload = {
  id: "routing-test-1",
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
// ROUTING OPTIMIZATION TESTS
// ==========================================

describe("Model Routing Optimizer", () => {

  it("defines the correct default routing percentages", () => {
    expect(DEFAULT_ROUTING_PERCENTAGES.frontier)
      .toBe(0);

    expect(DEFAULT_ROUTING_PERCENTAGES.good_enough)
      .toBe(30);

    expect(DEFAULT_ROUTING_PERCENTAGES.cheapest)
      .toBe(50);
  });

  it("finds a cheaper compatible routing model", () => {
    const result = optimizeRouting(
      baseWorkload,
      modelCatalog
    );

    expect(result.applied).toBe(true);
    expect(result.routedModelId).not.toBeNull();

    expect(result.routedModelId)
      .not.toBe(baseWorkload.modelId);

    expect(result.monthlySavings)
      .toBeGreaterThan(0);
  });

  it("routes 30% of good-enough workloads by default", () => {
    const result = optimizeRouting(
      baseWorkload,
      modelCatalog
    );

    expect(result.applied).toBe(true);

    expect(result.routingPercent).toBe(30);

    expect(result.routedModelRequests)
      .toBe(30_000);

    expect(result.originalModelRequests)
      .toBe(70_000);
  });

  it("routes 50% of cheapest-quality workloads by default", () => {
    const result = optimizeRouting(
      {
        ...baseWorkload,
        qualityRequirement: "cheapest",
      },
      modelCatalog
    );

    expect(result.applied).toBe(true);
    expect(result.routingPercent).toBe(50);

    expect(result.routedModelRequests)
      .toBe(50_000);

    expect(result.originalModelRequests)
      .toBe(50_000);
  });

  it("disables routing for frontier workloads", () => {
    const result = optimizeRouting(
      {
        ...baseWorkload,
        modelId: "gpt-6.3-astra",
        qualityRequirement: "frontier",
      },
      modelCatalog
    );

    expect(result.applied).toBe(false);
    expect(result.routedModelRequests).toBe(0);
    expect(result.monthlySavings).toBe(0);
  });

  it("preserves frontier requirements even with custom routing", () => {
    const result = optimizeRouting(
      {
        ...baseWorkload,
        modelId: "gpt-6.3-astra",
        qualityRequirement: "frontier",
      },
      modelCatalog,
      50
    );

    expect(result.applied).toBe(false);
    expect(result.routedModelRequests).toBe(0);
    expect(result.monthlySavings).toBe(0);
  });

  it("supports custom routing percentages", () => {
    const result = optimizeRouting(
      baseWorkload,
      modelCatalog,
      20
    );

    expect(result.applied).toBe(true);
    expect(result.routingPercent).toBe(20);

    expect(result.routedModelRequests)
      .toBe(20_000);

    expect(result.originalModelRequests)
      .toBe(80_000);
  });

  it("does not double count requests", () => {
    const result = optimizeRouting(
      baseWorkload,
      modelCatalog
    );

    expect(result.applied).toBe(true);

    expect(
      result.originalModelRequests +
      result.routedModelRequests
    ).toBe(baseWorkload.monthlyRequests);
  });

  it("calculates the original monthly cost correctly", () => {
    const baseline =
      calculateBaselineCost(baseWorkload);

    const result = optimizeRouting(
      baseWorkload,
      modelCatalog
    );

    expect(result.originalMonthlyCost)
      .toBeCloseTo(baseline.monthlyCost, 6);
  });

  it("calculates retained and routed model costs correctly", () => {
    const result = optimizeRouting(
      baseWorkload,
      modelCatalog
    );

    expect(result.applied).toBe(true);
    expect(result.routedModelId).not.toBeNull();

    const retainedWorkload: Workload = {
      ...baseWorkload,
      monthlyRequests:
        result.originalModelRequests,
    };

    const routedWorkload: Workload = {
      ...baseWorkload,
      modelId: result.routedModelId!,
      monthlyRequests:
        result.routedModelRequests,
    };

    const retainedCost =
      calculateBaselineCost(
        retainedWorkload
      ).monthlyCost;

    const routedCost =
      calculateBaselineCost(
        routedWorkload
      ).monthlyCost;

    expect(result.originalModelCost)
      .toBeCloseTo(retainedCost, 6);

    expect(result.routedModelCost)
      .toBeCloseTo(routedCost, 6);

    expect(result.optimizedMonthlyCost)
      .toBeCloseTo(
        retainedCost + routedCost,
        6
      );
  });

  it("calculates monthly and annual savings correctly", () => {
    const result = optimizeRouting(
      baseWorkload,
      modelCatalog
    );

    expect(result.applied).toBe(true);

    const expectedSavings =
      result.originalMonthlyCost -
      result.optimizedMonthlyCost;

    expect(result.monthlySavings)
      .toBeCloseTo(expectedSavings, 6);

    expect(result.annualSavings)
      .toBeCloseTo(expectedSavings * 12, 6);

    expect(result.savingsPercent)
      .toBeCloseTo(
        (expectedSavings /
          result.originalMonthlyCost) * 100,
        6
      );
  });

  it("only selects compatible routing models", () => {
    const result = optimizeRouting(
      baseWorkload,
      modelCatalog
    );

    expect(result.applied).toBe(true);

    const routedModel = modelCatalog.find(
      (model) =>
        model.id === result.routedModelId
    );

    expect(routedModel).toBeDefined();

    const compatibility =
      checkModelCompatibility(
        routedModel!,
        baseWorkload
      );

    expect(compatibility.compatible)
      .toBe(true);
  });

  it("returns original cost when routing is zero", () => {
    const result = optimizeRouting(
      baseWorkload,
      modelCatalog,
      0
    );

    expect(result.applied).toBe(false);
    expect(result.monthlySavings).toBe(0);

    expect(result.optimizedMonthlyCost)
      .toBe(result.originalMonthlyCost);
  });

  it("rejects invalid routing percentages", () => {
    for (const percent of [
      -10,
      110,
      NaN,
      Infinity,
    ]) {
      expect(() =>
        optimizeRouting(
          baseWorkload,
          modelCatalog,
          percent
        )
      ).toThrow();
    }
  });

  it("does not treat full migration as partial routing", () => {
    const result = optimizeRouting(
      baseWorkload,
      modelCatalog,
      100
    );

    expect(result.applied).toBe(false);
    expect(result.monthlySavings).toBe(0);
  });

  it("handles workloads with zero monthly requests", () => {
    const result = optimizeRouting(
      {
        ...baseWorkload,
        monthlyRequests: 0,
      },
      modelCatalog
    );

    expect(result.applied).toBe(false);
    expect(result.originalMonthlyCost).toBe(0);
    expect(result.optimizedMonthlyCost).toBe(0);
    expect(result.monthlySavings).toBe(0);
    expect(result.savingsPercent).toBe(0);
  });

  it("handles an empty alternative model catalog", () => {
    const result = optimizeRouting(
      baseWorkload,
      []
    );

    expect(result.applied).toBe(false);
    expect(result.routedModelId).toBeNull();
    expect(result.monthlySavings).toBe(0);

    expect(result.optimizedMonthlyCost)
      .toBe(result.originalMonthlyCost);
  });

  it("rounds routed requests down to whole requests", () => {
    const result = optimizeRouting(
      {
        ...baseWorkload,
        monthlyRequests: 7,
      },
      modelCatalog,
      50
    );

    expect(result.applied).toBe(true);

    expect(result.routedModelRequests)
      .toBe(3);

    expect(result.originalModelRequests)
      .toBe(4);

    expect(result.routingPercent)
      .toBeCloseTo((3 / 7) * 100, 6);
  });

  it("skips workloads without complete routable requests", () => {
    const result = optimizeRouting(
      {
        ...baseWorkload,
        monthlyRequests: 1,
      },
      modelCatalog,
      30
    );

    expect(result.applied).toBe(false);
    expect(result.routedModelRequests).toBe(0);
    expect(result.monthlySavings).toBe(0);
  });

  it("includes routing assumptions in the result", () => {
    const result = optimizeRouting(
      baseWorkload,
      modelCatalog
    );

    expect(result.applied).toBe(true);

    expect(result.assumptions.length)
      .toBeGreaterThan(0);

    expect(
      result.assumptions.some(
        (assumption) =>
          assumption.includes("classification costs")
      )
    ).toBe(true);
  });
});
