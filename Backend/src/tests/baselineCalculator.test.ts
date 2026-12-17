
import { describe, it, expect } from "vitest";

import {
  calculateBaselineCost,
  calculateBaselineSummary,
} from "../engine/baselineCalculator.js";

import {
  resolvePricing,
  PricingResolutionError,
} from "../engine/pricingResolver.js";

import type { Workload } from "../types/workload.types.js";

const sampleWorkload: Workload = {
  id: "2171ca78-fda2-4618-899c-9b5d27fc7af7",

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

describe("Baseline Cost Calculator", () => {

  it("calculates standard monthly and annual costs", () => {
    const result =
      calculateBaselineCost(sampleWorkload);

    expect(result.monthlyInputTokens)
      .toBe(200_000_000);

    expect(result.monthlyOutputTokens)
      .toBe(50_000_000);

    expect(result.monthlyTotalTokens)
      .toBe(250_000_000);

    expect(result.monthlyInputCost)
      .toBeCloseTo(400);

    expect(result.monthlyOutputCost)
      .toBeCloseTo(500);

    expect(result.monthlyCost)
      .toBeCloseTo(900);

    expect(result.annualCost)
      .toBeCloseTo(10_800);
  });

  it("aggregates multiple workload costs correctly", () => {
    const secondWorkload: Workload = {
      ...sampleWorkload,

      id: "2171ca78-fda2-4618-899c-9b5d27fc7af8",

      name: "Data Classification",

      modelId: "mistral-small-4",

      monthlyRequests: 100_000,

      inputTokens: 1_000,
      outputTokens: 250,

      taskType: "classification",
    };

    const result = calculateBaselineSummary([
      sampleWorkload,
      secondWorkload,
    ]);

    expect(result.totalWorkloads).toBe(2);

    expect(result.totalMonthlyRequests)
      .toBe(200_000);

    expect(result.totalMonthlyCost)
      .toBeCloseTo(930);

    expect(result.totalAnnualCost)
      .toBeCloseTo(11_160);
  });

  it("handles zero output tokens", () => {
    const result = calculateBaselineCost({
      ...sampleWorkload,
      outputTokens: 0,
    });

    expect(result.monthlyOutputCost).toBe(0);

    expect(result.monthlyCost)
      .toBeCloseTo(400);
  });

  it("does not apply optimization discounts to baseline", () => {
    const result = calculateBaselineCost({
      ...sampleWorkload,

      repeatedPrefixPercent: 100,
      batchablePercent: 100,
    });

    expect(result.monthlyCost)
      .toBeCloseTo(900);
  });

  it("preserves small costs without premature rounding", () => {
    const result = calculateBaselineCost({
      ...sampleWorkload,

      modelId: "gpt-6-luna",

      monthlyRequests: 1,

      inputTokens: 1,
      outputTokens: 1,
    });

    expect(result.monthlyCost)
      .toBeCloseTo(0.0000006, 12);
  });
});

describe("Pricing Resolver", () => {

  it("resolves standard model pricing", () => {
    const result =
      resolvePricing(sampleWorkload);

    expect(result.appliedPricing.pricingType)
      .toBe("standard");

    expect(result.appliedPricing.inputPricePerMillion)
      .toBe(2);

    expect(result.appliedPricing.outputPricePerMillion)
      .toBe(10);
  });

  it("applies verified long-context pricing", () => {
    const result = calculateBaselineCost({
      ...sampleWorkload,

      modelId: "claude-haiku-5.5",

      monthlyRequests: 1_000,

      inputTokens: 150_000,
      outputTokens: 500,
    });

    expect(result.pricing.pricingType)
      .toBe("long_context");

    expect(result.pricing.inputPricePerMillion)
      .toBe(0.50);

    expect(result.pricing.outputPricePerMillion)
      .toBe(2.50);

    expect(result.monthlyCost)
      .toBeCloseTo(76.25);
  });

  it("uses standard pricing at the exact threshold", () => {
    const result = resolvePricing({
      ...sampleWorkload,

      modelId: "claude-haiku-5.5",

      inputTokens: 100_000,
    });

    expect(result.appliedPricing.pricingType)
      .toBe("standard");
  });

  it("rejects unknown models", () => {
    expect(() =>
      resolvePricing({
        ...sampleWorkload,
        modelId: "unknown-model",
      })
    ).toThrow(PricingResolutionError);
  });

  it("rejects unverified long-context pricing", () => {
    expect(() =>
      resolvePricing({
        ...sampleWorkload,
        inputTokens: 300_000,
      })
    ).toThrow(/Long-context pricing is not verified/);
  });

  it("rejects workloads exceeding context limits", () => {
    expect(() =>
      resolvePricing({
        ...sampleWorkload,

        modelId: "deepseek-v4-pro",

        inputTokens: 900_000,
        outputTokens: 200_000,
      })
    ).toThrow(/context window/);
  });

  it("rejects workloads exceeding output limits", () => {
    expect(() =>
      resolvePricing({
        ...sampleWorkload,

        modelId: "deepseek-v4-pro",

        inputTokens: 1_000,
        outputTokens: 400_000,
      })
    ).toThrow(/maximum limit/);
  });

  it("resolves pricing for an alternative model", () => {
    const result = resolvePricing(
      sampleWorkload,
      "mistral-small-4"
    );

    expect(result.model.id)
      .toBe("mistral-small-4");

    expect(result.appliedPricing.inputPricePerMillion)
      .toBe(0.15);

    expect(result.appliedPricing.outputPricePerMillion)
      .toBe(0.60);
  });
});
