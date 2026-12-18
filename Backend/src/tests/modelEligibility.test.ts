
import { describe, it, expect } from "vitest";

import {
  meetsQualityRequirement,
  getTaskTier,
  isModelQualityEligible,
  filterQualityEligibleModels,
} from "../engine/modelEligibility.js";

import type {
  LLMModel,
  ModelTier,
} from "../types/model.types.js";

// Synthetic models for testing eligibility logic.
// These are not real provider quality assessments.
function createModel(
  id: string,
  chatTier?: ModelTier
): LLMModel {
  return {
    id,
    apiModelId: id,
    name: id,
    provider: "openai",
    tier: "frontier",

    pricing: {
      input: 1,
      output: 2,
      cache: null,
      batch: null,
    },

    contextWindow: 128000,
    maxOutputTokens: 16000,

    contextPricingRules: [],

    taskTiers: chatTier
      ? { chat: chatTier }
      : {},

    sourceUrl: "https://example.com",
    lastVerified: "2026-12-18",
    pricingNotes: [],
  };
}

describe("Model quality eligibility", () => {
  it("accepts frontier models for frontier requirements", () => {
    expect(
      meetsQualityRequirement("frontier", "frontier")
    ).toBe(true);
  });

  it("rejects mid models for frontier requirements", () => {
    expect(
      meetsQualityRequirement("mid", "frontier")
    ).toBe(false);
  });

  it("accepts mid models for good-enough requirements", () => {
    expect(
      meetsQualityRequirement("mid", "good_enough")
    ).toBe(true);
  });

  it("rejects small models for good-enough requirements", () => {
    expect(
      meetsQualityRequirement("small", "good_enough")
    ).toBe(false);
  });

  it("accepts small models for cheapest requirements", () => {
    expect(
      meetsQualityRequirement("small", "cheapest")
    ).toBe(true);
  });

  it("retrieves task-specific tiers", () => {
    const model = createModel("test-model", "mid");

    expect(getTaskTier(model, "chat")).toBe("mid");
  });

  it("returns null for missing task-specific tiers", () => {
    const model = createModel("test-model");

    expect(getTaskTier(model, "chat")).toBeNull();
  });

  it("rejects models with missing task-specific tiers", () => {
    const model = createModel("test-model");

    expect(
      isModelQualityEligible(
        model,
        "chat",
        "cheapest"
      )
    ).toBe(false);
  });

  it("uses task-specific tier instead of general tier", () => {
    const model = createModel("test-model", "small");

    expect(
      isModelQualityEligible(
        model,
        "chat",
        "frontier"
      )
    ).toBe(false);
  });

  it("filters models according to quality requirements", () => {
    const models = [
      createModel("frontier-model", "frontier"),
      createModel("mid-model", "mid"),
      createModel("small-model", "small"),
      createModel("unknown-model"),
    ];

    const eligible = filterQualityEligibleModels(
      models,
      "chat",
      "good_enough"
    );

    expect(
      eligible.map((model) => model.id)
    ).toEqual([
      "frontier-model",
      "mid-model",
    ]);
  });
});
