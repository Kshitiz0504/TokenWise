
import type {
  ModelTier,
  TaskType,
} from "../types/model.types.js";

// ==========================================
// TYPES
// ==========================================

export interface QualityEvidence {
  sourceUrl: string;
  description: string;
  checkedAt: string;

  evidenceType:
    | "benchmark"
    | "provider_documentation"
    | "engineering_judgment";
}

export interface ModelQualityProfile {
  contextWindow: number | null;
  maxOutputTokens: number | null;

  taskTiers: Partial<Record<TaskType, ModelTier>>;

  evidence: QualityEvidence[];
  limitations: string[];
}

// ==========================================
// CONSTANTS
// ==========================================

// Application-level assumption, not a verified
// provider maximum output limit.
const MISTRAL_SAFE_OUTPUT_LIMIT = 8_192;

const MISTRAL_OUTPUT_LIMITATION =
  "An application-level output cap of 8192 tokens is assumed for conservative recommendations; the independent provider output limit is unverified.";

// ==========================================
// QUALITY PROFILE HELPER
// ==========================================

function createQualityProfile(
  contextWindow: number | null,
  maxOutputTokens: number | null,
  taskTiers: Partial<Record<TaskType, ModelTier>>,
  sourceUrl: string,
  description: string,
  limitations: string[] = []
): ModelQualityProfile {
  return {
    contextWindow,
    maxOutputTokens,
    taskTiers,

    evidence: [
      {
        sourceUrl,
        description,
        checkedAt: "2026-12-19",
        evidenceType: "provider_documentation",
      },
      {
        sourceUrl,
        description:
          "Task tiers are provisional engineering estimates based on documented model capabilities.",
        checkedAt: "2026-12-19",
        evidenceType: "engineering_judgment",
      },
    ],

    limitations: [
      "Task-specific quality is not guaranteed.",
      "Evaluate representative workload samples before migration.",
      ...limitations,
    ],
  };
}

// ==========================================
// MODEL QUALITY CATALOG
// ==========================================

export const modelQualityCatalog: Record<
  string,
  ModelQualityProfile
> = {

  // ==========================================
  // OPENAI
  // ==========================================

  "gpt-6.3-astra": createQualityProfile(
    1_048_576,
    128_000,
    {
      chat: "mid",
      classification: "mid",
      summarization: "mid",
      code_generation: "frontier",
      rag: "mid",
      agentic: "frontier",
    },
    "https://developers.openai.com/api/docs/models",
    "Flagship model positioned for complex reasoning and coding.",
    [
      "Frontier classification reflects provider positioning, not proven workload equivalence.",
    ]
  ),

  "gpt-6.2-sol": createQualityProfile(
    1_048_576,
    128_000,
    {
      chat: "mid",
      classification: "mid",
      summarization: "mid",
      code_generation: "mid",
      rag: "mid",
      agentic: "mid",
    },
    "https://developers.openai.com/api/docs/models",
    "General-purpose model for coding and agent workflows."
  ),

  "gpt-6.1-terra": createQualityProfile(
    1_048_576,
    128_000,
    {
      chat: "mid",
      classification: "mid",
      summarization: "mid",
      code_generation: "mid",
      rag: "mid",
      agentic: "mid",
    },
    "https://developers.openai.com/api/docs/models",
    "Efficiency-oriented model for writing, reasoning and tool use."
  ),

  "gpt-6-luna": createQualityProfile(
    1_050_000,
    128_000,
    {
      chat: "small",
      classification: "small",
      summarization: "small",
      rag: "small",
    },
    "https://developers.openai.com/api/docs/models/gpt-6-luna",
    "Cost-efficient model designed for focused, high-volume tasks with structured output and function calling support.",
    [
      "Complex coding and agentic quality remain unclassified.",
      "Long-context requests may incur higher token prices.",
    ]
  ),

  // ==========================================
  // ANTHROPIC
  // ==========================================

  "claude-fable-5.2": createQualityProfile(
    1_000_000,
    128_000,
    {
      chat: "mid",
      classification: "mid",
      summarization: "mid",
      code_generation: "frontier",
      rag: "mid",
      agentic: "frontier",
    },
    "https://platform.claude.com/docs/en/models/overview",
    "Positioned for demanding reasoning and long-horizon agentic workloads.",
    [
      "Frontier equivalence requires workload-specific evaluation.",
    ]
  ),

  "claude-opus-5.5": createQualityProfile(
    1_000_000,
    128_000,
    {
      chat: "mid",
      classification: "mid",
      summarization: "mid",
      code_generation: "frontier",
      rag: "mid",
      agentic: "frontier",
    },
    "https://platform.claude.com/docs/en/models/opus-5-5/overview",
    "Positioned for complex software engineering and autonomous coding."
  ),

  "claude-sonnet-5.5": createQualityProfile(
    1_000_000,
    128_000,
    {
      chat: "mid",
      classification: "mid",
      summarization: "mid",
      code_generation: "mid",
      rag: "mid",
      agentic: "mid",
    },
    "https://platform.claude.com/docs/en/models/sonnet-5-5/overview",
    "Positioned for coding and enterprise agent workflows."
  ),

  "claude-haiku-5.5": createQualityProfile(
    1_000_000,
    128_000,
    {
      chat: "small",
      classification: "mid",
      summarization: "small",
      code_generation: "small",
      rag: "small",
      agentic: "small",
    },
    "https://platform.claude.com/docs/en/models/haiku-5-5/overview",
    "Positioned for high-volume classification, extraction and routing.",
    [
      "Complex reasoning and coding may require larger models.",
    ]
  ),

  // ==========================================
  // GOOGLE GEMINI
  // ==========================================

  "gemini-4-carbon": createQualityProfile(
    1_048_576,
    32_768,
    {
      chat: "mid",
      classification: "mid",
      summarization: "mid",
      code_generation: "frontier",
      rag: "mid",
      agentic: "frontier",
    },
    "https://docs.cloud.google.com/gemini/platform/models/gemini/4-carbon",
    "Positioned for complex reasoning and coding.",
    [
      "Conservative synchronous output limit used.",
      "Developer API availability should be confirmed.",
    ]
  ),

  "gemini-4-neon": createQualityProfile(
    1_048_576,
    65_536,
    {
      chat: "mid",
      classification: "mid",
      summarization: "mid",
      code_generation: "frontier",
      rag: "mid",
      agentic: "frontier",
    },
    "https://docs.cloud.google.com/gemini/platform/models/gemini/4-neon",
    "Positioned for advanced coding and multi-step reasoning.",
    [
      "Extended output generation is excluded.",
      "Developer API availability should be confirmed.",
    ]
  ),

  "gemini-4-hydrogen": createQualityProfile(
    1_048_576,
    65_536,
    {
      chat: "mid",
      classification: "mid",
      summarization: "mid",
      code_generation: "mid",
      rag: "mid",
      agentic: "mid",
    },
    "https://docs.cloud.google.com/gemini/platform/models/gemini/4-hydrogen",
    "Efficiency-oriented model for coding and enterprise workflows.",
    [
      "Extended output generation is excluded.",
      "Developer API availability should be confirmed.",
    ]
  ),

  "gemini-2.5-flash-lite": createQualityProfile(
    null,
    null,
    {},
    "https://ai.google.dev/gemini-api/docs/deprecations",
    "Legacy cost-efficient model with availability restrictions requiring verification.",
    [
      "Availability for new projects should be confirmed.",
      "Retained for existing workload cost calculations.",
      "Excluded from migration recommendations.",
      "Token limits remain unverified in this catalog.",
    ]
  ),

  // ==========================================
  // MISTRAL AI
  // ==========================================

  "mistral-large-4": createQualityProfile(
    1_000_000,
    MISTRAL_SAFE_OUTPUT_LIMIT,
    {
      chat: "mid",
      classification: "mid",
      summarization: "mid",
      code_generation: "mid",
      rag: "mid",
      agentic: "mid",
    },
    "https://docs.mistral.ai/models/mistral-large-4-0",
    "Hybrid instruction and reasoning model with coding, structured outputs, document Q&A and agentic capabilities.",
    [
      MISTRAL_OUTPUT_LIMITATION,
      "Frontier equivalence is not established.",
    ]
  ),

  "mistral-small-4": createQualityProfile(
    256_000,
    MISTRAL_SAFE_OUTPUT_LIMIT,
    {
      chat: "mid",
      classification: "mid",
      summarization: "mid",
      code_generation: "mid",
      rag: "mid",
      agentic: "mid",
    },
    "https://docs.mistral.ai/models/mistral-small-4-0-26-03",
    "Efficient hybrid model combining instruction following, reasoning and coding.",
    [
      MISTRAL_OUTPUT_LIMITATION,
      "Complex reasoning requires workload-specific evaluation.",
    ]
  ),

  "ministral-3-14b": createQualityProfile(
    256_000,
    MISTRAL_SAFE_OUTPUT_LIMIT,
    {
      chat: "small",
      classification: "small",
      summarization: "small",
      rag: "small",
    },
    "https://docs.mistral.ai/models/ministral-3-14b-25-12",
    "Compact model supporting structured outputs, function calling and document Q&A.",
    [
      MISTRAL_OUTPUT_LIMITATION,
      "Complex coding and agentic tiers remain unclassified.",
    ]
  ),

  "ministral-3-8b": createQualityProfile(
    256_000,
    MISTRAL_SAFE_OUTPUT_LIMIT,
    {
      chat: "small",
      classification: "small",
      summarization: "small",
      rag: "small",
    },
    "https://docs.mistral.ai/models/model-cards/ministral-3-8b-25-12",
    "Efficient compact model with text, vision and structured output capabilities.",
    [
      MISTRAL_OUTPUT_LIMITATION,
      "Complex reasoning quality is not established.",
    ]
  ),

  "ministral-3-3b": createQualityProfile(
    256_000,
    MISTRAL_SAFE_OUTPUT_LIMIT,
    {
      chat: "small",
      classification: "small",
    },
    "https://docs.mistral.ai/resources/release-notes/2025-12-02-mistral-large-3-and-ministral-3-release",
    "Small edge-oriented model designed for efficient inference.",
    [
      MISTRAL_OUTPUT_LIMITATION,
      "Advanced task classifications remain undefined.",
    ]
  ),

  // ==========================================
  // DEEPSEEK
  // ==========================================

  "deepseek-v4-pro": createQualityProfile(
    1_000_000,
    384_000,
    {
      classification: "mid",
      agentic: "mid",
    },
    "https://api-docs.deepseek.com/quick_start/pricing/",
    "Documents thinking modes, JSON output, tool calls and token limits.",
    [
      "Reasoning tokens may increase actual output costs.",
      "Frontier equivalence has not been established.",
      "Unsupported task classifications remain undefined.",
    ]
  ),

  "deepseek-v4.1-flash": createQualityProfile(
    1_000_000,
    384_000,
    {
      classification: "small",
      agentic: "mid",
    },
    "https://api-docs.deepseek.com/quick_start/pricing/",
    "Documents structured output, tool calling and token limits.",
    [
      "Complex reasoning quality requires workload-specific evaluation.",
      "Coding tier remains unclassified pending relevant evidence.",
    ]
  ),

  // ==========================================
  // GROQ
  // ==========================================

  "gpt-oss-120b": {
    contextWindow: 131_072,
    maxOutputTokens: 65_536,

    taskTiers: {
      chat: "mid",
      classification: "mid",
      summarization: "mid",
      code_generation: "mid",
      rag: "mid",
      agentic: "mid",
    },

    evidence: [
      {
        sourceUrl:
          "https://console.groq.com/docs/model/openai/gpt-oss-120b",
        description:
          "Documents reasoning, structured outputs, tool support and benchmark results.",
        checkedAt: "2026-12-19",
        evidenceType: "benchmark",
      },
      {
        sourceUrl:
          "https://console.groq.com/docs/models",
        description:
          "Hosted model context and completion limits.",
        checkedAt: "2026-12-19",
        evidenceType: "provider_documentation",
      },
    ],

    limitations: [
      "Task tiers are provisional engineering judgments.",
      "Frontier equivalence is not established.",
      "Summarization and RAG tiers are indirect capability estimates.",
      "Quality depends on reasoning configuration.",
    ],
  },

  "gpt-oss-20b": {
    contextWindow: 131_072,
    maxOutputTokens: 65_536,

    taskTiers: {
      chat: "small",
      classification: "small",
      summarization: "small",
      code_generation: "mid",
      rag: "small",
      agentic: "small",
    },

    evidence: [
      {
        sourceUrl:
          "https://console.groq.com/docs/changelog",
        description:
          "Reports general knowledge and coding benchmark results.",
        checkedAt: "2026-12-19",
        evidenceType: "benchmark",
      },
      {
        sourceUrl:
          "https://console.groq.com/docs/models",
        description:
          "Documents hosted model context and completion limits.",
        checkedAt: "2026-12-19",
        evidenceType: "provider_documentation",
      },
    ],

    limitations: [
      "Complex multi-step reasoning requires evaluation.",
      "Task tiers are provisional engineering judgments.",
      "Actual quality depends on workload complexity.",
    ],
  },
};

// ==========================================
// QUALITY PROFILE LOOKUP
// ==========================================

export function getModelQuality(
  modelId: string
): ModelQualityProfile | undefined {
  return modelQualityCatalog[modelId];
}
