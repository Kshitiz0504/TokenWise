
import { getModelQuality } from "./modelQualityCatalog.js";

import type {
  LLMModel,
  CachePricing,
  BatchPricing,
  TokenPricing,
} from "../types/model.types.js";

export const PRICING_VERSION = "2026-12-17";

const SOURCES = {
  openai: "https://developers.openai.com/api/docs/pricing",
  anthropic: "https://platform.claude.com/docs/en/about-claude/pricing",
  google: "https://ai.google.dev/gemini-api/docs/pricing",
  mistral: "https://docs.mistral.ai/inference/pricing",
  deepseek: "https://api-docs.deepseek.com/quick_start/pricing/",
  groq: "https://console.groq.com/docs/models",
};

// Creates a consistent cache pricing object.
function createCache(
  read: number,
  options: Partial<Omit<CachePricing, "read">> = {}
): CachePricing {
  return {
    read,
    writeShort: null,
    writeLong: null,
    shortRetentionMinutes: null,
    longRetentionMinutes: null,
    storagePerMillionTokensPerHour: null,
    minCacheableTokens: null,
    mode: "unknown",
    ...options,
  };
}

// Creates a batch pricing object.
function createBatch(
  input: number,
  output: number,
  cache: CachePricing | null = null
): BatchPricing {
  return {
    input,
    output,
    cache,
    completionWindowHours: null,
  };
}

// Creates a complete token pricing object.
function createPricing(
  input: number,
  output: number,
  cache: CachePricing | null = null,
  batch: BatchPricing | null = null
): TokenPricing {
  return {
    input,
    output,
    cache,
    batch,
  };
}

// OpenAI cache pricing helper.
function openAICache(
  read: number,
  writeShort: number,
  writeLong: number
): CachePricing {
  return createCache(read, {
    writeShort,
    writeLong,
    shortRetentionMinutes: 30,
    longRetentionMinutes: 720,
  });
}

// Anthropic cache pricing helper.
function anthropicCache(
  read: number,
  writeShort: number,
  writeLong: number
): CachePricing {
  return createCache(read, {
    writeShort,
    writeLong,
    shortRetentionMinutes: 5,
    longRetentionMinutes: 60,
    mode: "explicit",
  });
}

// Gemini implicit caching helper.
function geminiCache(read: number): CachePricing {
  return createCache(read, {
    mode: "implicit",
  });
}

// Provides default values for unverified model metadata.
type ModelInput = Omit<
  LLMModel,
  | "sourceUrl"
  | "lastVerified"
  | "contextWindow"
  | "maxOutputTokens"
  | "contextPricingRules"
  | "taskTiers"
  | "apiModelId"
> &
  Partial<
    Pick<
      LLMModel,
      | "contextWindow"
      | "maxOutputTokens"
      | "contextPricingRules"
      | "taskTiers"
      | "apiModelId"
    >
  >;


function createModel(model: ModelInput): LLMModel {
  const quality = getModelQuality(model.id);

  return {
    apiModelId: null,
    contextPricingRules: [],

    ...model,

    contextWindow:
      quality?.contextWindow ??
      model.contextWindow ??
      null,

    maxOutputTokens:
      quality?.maxOutputTokens ??
      model.maxOutputTokens ??
      null,

    taskTiers: {
      ...model.taskTiers,
      ...quality?.taskTiers,
    },

    sourceUrl: SOURCES[model.provider],
    lastVerified: PRICING_VERSION,
  };
}


export const modelCatalog: LLMModel[] = [

  // ==========================================
  // OPENAI
  // ==========================================

  createModel({
    id: "gpt-6.3-astra",
    apiModelId: "gpt-6.3-astra",
    name: "GPT-6.3 Astra",
    provider: "openai",
    tier: "frontier",

    pricing: createPricing(
      8,
      40,
      openAICache(0.40, 10, 20),
      createBatch(
        4,
        20,
        openAICache(0.20, 5, 10)
      )
    ),

    contextPricingRules: [
      {
        aboveInputTokens: 272000,
        pricing: null,
      },
    ],

    pricingNotes: [
      "Standard short-context pricing.",
      "Long-context pricing requires verification.",
      "Batch API pricing is available.",
    ],
  }),

  createModel({
    id: "gpt-6.2-sol",
    apiModelId: "gpt-6.2-sol",
    name: "GPT-6.2 Sol",
    provider: "openai",
    tier: "mid",

    pricing: createPricing(
      2,
      10,
      openAICache(0.10, 2.50, 5),
      createBatch(
        1,
        5,
        openAICache(0.05, 1.25, 2.50)
      )
    ),

    contextPricingRules: [
      {
        aboveInputTokens: 272000,
        pricing: null,
      },
    ],

    pricingNotes: [
      "Standard short-context pricing.",
      "Batch API pricing is available.",
    ],
  }),

  createModel({
    id: "gpt-6.1-terra",
    apiModelId: "gpt-6.1-terra",
    name: "GPT-6.1 Terra",
    provider: "openai",
    tier: "mid",

    pricing: createPricing(
      1,
      5,
      openAICache(0.05, 1.25, 2.50),
      createBatch(
        0.50,
        2.50,
        openAICache(0.025, 0.625, 1.25)
      )
    ),

    contextPricingRules: [
      {
        aboveInputTokens: 272000,
        pricing: null,
      },
    ],

    pricingNotes: [
      "Standard short-context pricing.",
      "Batch/Flex rates collected.",
    ],
  }),

  createModel({
    id: "gpt-6-luna",
    apiModelId: "gpt-6-luna",
    name: "GPT-6 Luna",
    provider: "openai",
    tier: "small",

    pricing: createPricing(
      0.10,
      0.50,
      openAICache(0.01, 0.125, 0.25),
      createBatch(
        0.05,
        0.25,
        openAICache(0.005, 0.0625, 0.125)
      )
    ),

    contextPricingRules: [
      {
        aboveInputTokens: 272000,
        pricing: null,
      },
    ],

    pricingNotes: [
      "Standard short-context pricing.",
      "Low-cost model.",
    ],
  }),

  // ==========================================
  // ANTHROPIC
  // ==========================================

  createModel({
    id: "claude-fable-5.2",
    name: "Claude Fable 5.2",
    provider: "anthropic",
    tier: "frontier",

    pricing: createPricing(
      8,
      40,
      anthropicCache(0.20, 10, 16),
      createBatch(4, 20)
    ),

    pricingNotes: [
      "Five-minute and one-hour cache retention.",
      "Combined batch-cache rates require validation.",
    ],
  }),

  createModel({
    id: "claude-opus-5.5",
    name: "Claude Opus 5.5",
    provider: "anthropic",
    tier: "frontier",

    pricing: createPricing(
      4,
      20,
      anthropicCache(0.20, 5, 8),
      createBatch(2, 10)
    ),

    pricingNotes: [
      "Five-minute and one-hour cache retention.",
    ],
  }),

  createModel({
    id: "claude-sonnet-5.5",
    name: "Claude Sonnet 5.5",
    provider: "anthropic",
    tier: "mid",

    pricing: createPricing(
      2,
      10,
      anthropicCache(0.10, 2.50, 4),
      createBatch(1, 5)
    ),

    pricingNotes: [
      "Standard and batch pricing collected.",
    ],
  }),

  createModel({
    id: "claude-haiku-5.5",
    name: "Claude Haiku 5.5",
    provider: "anthropic",
    tier: "small",

    pricing: createPricing(
      0.10,
      0.50,
      anthropicCache(0.01, 0.125, 0.20),
      createBatch(0.05, 0.25)
    ),

    contextPricingRules: [
      {
        aboveInputTokens: 100000,
        pricing: createPricing(
          0.50,
          2.50,
          anthropicCache(0.05, 0.625, 1),
          createBatch(0.25, 1.25)
        ),
      },
    ],

    pricingNotes: [
      "Higher pricing above 100000 input tokens.",
    ],
  }),

  // ==========================================
  // GOOGLE GEMINI
  // ==========================================

  createModel({
    id: "gemini-4-carbon",
    name: "Gemini 4 Carbon",
    provider: "google",
    tier: "frontier",

    pricing: createPricing(
      4,
      20,
      geminiCache(0.20),
      createBatch(2, 10, geminiCache(0.10))
    ),

    pricingNotes: [
      "Paid-tier text pricing.",
      "Output pricing includes thinking tokens.",
      "Implicit caching.",
    ],
  }),

  createModel({
    id: "gemini-4-neon",
    name: "Gemini 4 Neon",
    provider: "google",
    tier: "frontier",

    pricing: createPricing(
      3,
      15,
      geminiCache(0.15),
      createBatch(1.50, 7.50, geminiCache(0.075))
    ),

    pricingNotes: [
      "Paid-tier text pricing.",
      "Implicit caching.",
    ],
  }),

  createModel({
    id: "gemini-4-hydrogen",
    name: "Gemini 4 Hydrogen",
    provider: "google",
    tier: "mid",

    pricing: createPricing(
      1.50,
      7.50,
      geminiCache(0.075),
      createBatch(0.75, 3.75, geminiCache(0.0375))
    ),

    pricingNotes: [
      "Paid-tier text pricing.",
      "Implicit caching.",
    ],
  }),

  createModel({
    id: "gemini-2.5-flash-lite",
    name: "Gemini 2.5 Flash-Lite",
    provider: "google",
    tier: "small",

    pricing: createPricing(
      0.10,
      0.40,
      createCache(0.01, {
        storagePerMillionTokensPerHour: 1,
        mode: "both",
      }),
      createBatch(
        0.05,
        0.20,
        createCache(0.01, {
          storagePerMillionTokensPerHour: 1,
          mode: "both",
        })
      )
    ),

    pricingNotes: [
      "Text-token pricing only.",
      "Explicit cache storage charges apply.",
      "Batch cached-input rate remains unchanged.",
    ],
  }),

  // ==========================================
  // MISTRAL AI
  // ==========================================

  createModel({
    id: "mistral-large-4",
    name: "Mistral Large 4",
    provider: "mistral",
    tier: "frontier",

    pricing: createPricing(
      0.70,
      2.10,
      createCache(0.07),
      createBatch(0.35, 1.05, createCache(0.035))
    ),

    pricingNotes: [
      "Global inference pricing.",
      "Standard and batch cache rates available.",
    ],
  }),

  createModel({
    id: "mistral-small-4",
    name: "Mistral Small 4",
    provider: "mistral",
    tier: "mid",

    pricing: createPricing(
      0.15,
      0.60,
      null,
      createBatch(0.075, 0.30)
    ),

    pricingNotes: [
      "Cache pricing not established.",
    ],
  }),

  createModel({
    id: "ministral-3-14b",
    name: "Ministral 3 14B",
    provider: "mistral",
    tier: "small",

    pricing: createPricing(
      0.20,
      0.20,
      null,
      createBatch(0.10, 0.10)
    ),

    pricingNotes: [
      "Cache pricing not established.",
    ],
  }),

  createModel({
    id: "ministral-3-8b",
    name: "Ministral 3 8B",
    provider: "mistral",
    tier: "small",

    pricing: createPricing(
      0.15,
      0.15,
      null,
      createBatch(0.075, 0.075)
    ),

    pricingNotes: [
      "Cache pricing not established.",
    ],
  }),

  createModel({
    id: "ministral-3-3b",
    name: "Ministral 3 3B",
    provider: "mistral",
    tier: "small",

    pricing: createPricing(
      0.10,
      0.10,
      null,
      createBatch(0.05, 0.05)
    ),

    pricingNotes: [
      "Cache pricing not established.",
    ],
  }),

  // ==========================================
  // DEEPSEEK
  // ==========================================

  createModel({
    id: "deepseek-v4-pro",
    apiModelId: "deepseek-v4-pro",
    name: "DeepSeek V4 Pro",
    provider: "deepseek",
    tier: "frontier",

    pricing: createPricing(
      1.32,
      3.96,
      createCache(0.044),
      null
    ),

    contextWindow: 1000000,
    maxOutputTokens: 384000,

    pricingNotes: [
      "Peak-hour pricing used as baseline.",
      "Off-peak input: 0.66 USD per million tokens.",
      "Off-peak output: 1.98 USD per million tokens.",
      "Batch pricing not established.",
    ],
  }),

  createModel({
    id: "deepseek-v4.1-flash",
    apiModelId: "deepseek-flash",
    name: "DeepSeek V4.1 Flash",
    provider: "deepseek",
    tier: "small",

    pricing: createPricing(
      0.30,
      1.20,
      createCache(0.006),
      null
    ),

    contextWindow: 1000000,
    maxOutputTokens: 384000,

    pricingNotes: [
      "Peak-hour pricing used as baseline.",
      "Off-peak input: 0.15 USD per million tokens.",
      "Off-peak output: 0.60 USD per million tokens.",
      "Batch pricing not established.",
    ],
  }),

  // ==========================================
  // GROQ
  // ==========================================

  createModel({
    id: "gpt-oss-120b",
    name: "GPT OSS 120B",
    provider: "groq",
    tier: "frontier",

    pricing: createPricing(
      0.33,
      0.71
    ),

    contextWindow: 131072,

    pricingNotes: [
      "Hosted open-weight production model.",
      "Cache and batch rates not established.",
      "Capability tier is provisional.",
    ],
  }),

  createModel({
    id: "gpt-oss-20b",
    name: "GPT OSS 20B",
    provider: "groq",
    tier: "small",

    pricing: createPricing(
      0.17,
      0.36
    ),

    contextWindow: 131072,

    pricingNotes: [
      "Hosted open-weight production model.",
      "Cache and batch rates not established.",
    ],
  }),
];

// Fast model lookup by internal ID.
export const modelMap = new Map(
  modelCatalog.map((model) => [model.id, model])
);

export function getModelById(
  modelId: string
): LLMModel | undefined {
  return modelMap.get(modelId);
}
