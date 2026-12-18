
import { describe, it, expect } from "vitest";

import {
  checkModelCompatibility,
  getCompatibleModels,
} from "../engine/modelCompatibility.js";

import type {
  LLMModel,
} from "../types/model.types.js";

import type {
  Workload,
} from "../types/workload.types.js";

const workload: Workload = {
  id: "test-workload",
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

// Synthetic model fixture.
function createModel(
  overrides: Partial<LLMModel> = {}
): LLMModel {
  return {
    id: "alternative-model",
    apiModelId: "alternative-model",
    name: "Alternative Model",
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

describe("Model compatibility", () => {
  it("accepts a fully compatible model", () => {
    const result = checkModelCompatibility(
      createModel(),
      workload
    );

    expect(result.compatible).toBe(true);
    expect(result.reasons).toEqual([]);
  });

  it("rejects insufficient task quality", () => {
    const model = createModel({
      taskTiers: { chat: "small" },
    });

    const result = checkModelCompatibility(
      model,
      workload
    );

    expect(result.compatible).toBe(false);

    expect(result.reasons).toContain(
      "QUALITY_REQUIREMENT_NOT_MET"
    );
  });

  it("rejects an insufficient context window", () => {
    const model = createModel({
      contextWindow: 2000,
    });

    const result = checkModelCompatibility(
      model,
      workload
    );

    expect(result.reasons).toContain(
      "CONTEXT_WINDOW_EXCEEDED"
    );
  });

  it("rejects insufficient output token limits", () => {
    const model = createModel({
      maxOutputTokens: 100,
    });

    const result = checkModelCompatibility(
      model,
      workload
    );

    expect(result.reasons).toContain(
      "OUTPUT_LIMIT_EXCEEDED"
    );
  });

  it("rejects unknown context windows", () => {
    const model = createModel({
      contextWindow: null,
    });

    expect(
      checkModelCompatibility(model, workload).reasons
    ).toContain("CONTEXT_WINDOW_UNKNOWN");
  });

  it("rejects unknown output limits", () => {
    const model = createModel({
      maxOutputTokens: null,
    });

    expect(
      checkModelCompatibility(model, workload).reasons
    ).toContain("OUTPUT_LIMIT_UNKNOWN");
  });

  it("accepts exact context and output boundaries", () => {
    const model = createModel({
      contextWindow: 2500,
      maxOutputTokens: 500,
    });

    expect(
      checkModelCompatibility(model, workload)
        .compatible
    ).toBe(true);
  });

  it("reports multiple incompatibility reasons", () => {
    const model = createModel({
      contextWindow: 1000,
      maxOutputTokens: 100,
      taskTiers: { chat: "small" },
    });

    const result = checkModelCompatibility(
      model,
      workload
    );

    expect(result.compatible).toBe(false);
    expect(result.reasons).toHaveLength(3);
  });

  it("excludes the current model from alternatives", () => {
    const models = [
      createModel({ id: "current-model" }),
      createModel({ id: "alternative-model" }),
    ];

    const result = getCompatibleModels(
      models,
      workload
    );

    expect(result.map((model) => model.id))
      .toEqual(["alternative-model"]);
  });

  it("returns an empty array when no models qualify", () => {
    const models = [
      createModel({
        contextWindow: 100,
      }),
      createModel({
        id: "small-model",
        taskTiers: { chat: "small" },
      }),
    ];

    expect(
      getCompatibleModels(models, workload)
    ).toEqual([]);
  });
});
