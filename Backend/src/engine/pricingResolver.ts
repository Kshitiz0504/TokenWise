
import { getModelById } from "../data/modelCatalog.js";

import type {
  LLMModel,
  TokenPricing,
} from "../types/model.types.js";

import type { Workload } from "../types/workload.types.js";

import type { AppliedPricing } from "../types/cost.types.js";

export class PricingResolutionError extends Error {
  constructor(
    message: string,
    public readonly code: string
  ) {
    super(message);
    this.name = "PricingResolutionError";
  }
}

export interface ResolvedPricing {
  model: LLMModel;
  tokenPricing: TokenPricing;
  appliedPricing: AppliedPricing;
}

export function resolvePricing(
  workload: Workload,
  modelId: string = workload.modelId
): ResolvedPricing {
  const model = getModelById(modelId);

  // 1. Validate model existence.
  if (!model) {
    throw new PricingResolutionError(
      `Unknown model: ${modelId}`,
      "MODEL_NOT_FOUND"
    );
  }

  // 2. Validate context window.
  const totalTokens =
    workload.inputTokens + workload.outputTokens;

  if (
    model.contextWindow !== null &&
    totalTokens > model.contextWindow
  ) {
    throw new PricingResolutionError(
      `Combined tokens exceed the context window of ${model.name}.`,
      "CONTEXT_LIMIT_EXCEEDED"
    );
  }

  // 3. Validate maximum output tokens.
  if (
    model.maxOutputTokens !== null &&
    workload.outputTokens > model.maxOutputTokens
  ) {
    throw new PricingResolutionError(
      `Output tokens exceed the maximum limit of ${model.name}.`,
      "OUTPUT_LIMIT_EXCEEDED"
    );
  }

  // 4. Find the applicable context pricing rule.
  const applicableRule = model.contextPricingRules
    .filter(
      (rule) =>
        workload.inputTokens > rule.aboveInputTokens
    )
    .sort(
      (a, b) =>
        b.aboveInputTokens - a.aboveInputTokens
    )[0];

  // 5. Reject unverified long-context pricing.
  if (applicableRule && applicableRule.pricing === null) {
    throw new PricingResolutionError(
      `Long-context pricing is not verified for ${model.name}.`,
      "UNVERIFIED_CONTEXT_PRICING"
    );
  }

  // 6. Select applicable pricing.
  const tokenPricing =
    applicableRule?.pricing ?? model.pricing;

  // 7. Return resolved model and pricing.
  return {
    model,
    tokenPricing,

    appliedPricing: {
      inputPricePerMillion: tokenPricing.input,
      outputPricePerMillion: tokenPricing.output,

      pricingType: applicableRule
        ? "long_context"
        : "standard",

      sourceUrl: model.sourceUrl,
      lastVerified: model.lastVerified,
    },
  };
}
