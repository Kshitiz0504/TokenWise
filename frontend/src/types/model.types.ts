
export type Provider =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "groq";

export type ModelTier = "frontier" | "mid" | "small";

export type TaskType =
  | "chat"
  | "classification"
  | "summarization"
  | "code_generation"
  | "rag"
  | "agentic";

export interface CachePricing {
  read: number;
  writeShort: number | null;
  writeLong: number | null;
  shortRetentionMinutes: number | null;
  longRetentionMinutes: number | null;
  storagePerMillionTokensPerHour: number | null;
  minCacheableTokens: number | null;
  mode: "implicit" | "explicit" | "both" | "unknown";
}

export interface BatchPricing {
  input: number;
  output: number;
  cache: CachePricing | null;
  completionWindowHours: number | null;
}

export interface TokenPricing {
  input: number;
  output: number;
  cache: CachePricing | null;
  batch: BatchPricing | null;
}

export interface ContextPricingRule {
  aboveInputTokens: number;
  pricing: TokenPricing | null;
}

export interface LLMModel {
  id: string;
  apiModelId: string | null;
  name: string;
  provider: Provider;
  tier: ModelTier;

  pricing: TokenPricing;

  contextWindow: number | null;
  maxOutputTokens: number | null;

  contextPricingRules: ContextPricingRule[];

  taskTiers: Partial<Record<TaskType, ModelTier>>;

  sourceUrl: string;
  lastVerified: string;
  pricingNotes: string[];
}

export interface ModelsResponse {
  success: boolean;
  pricingVersion: string;
  currency: "USD";
  pricingUnit: string;
  count: number;
  data: LLMModel[];
}

export interface ModelResponse {
  success: boolean;
  pricingVersion: string;
  currency: "USD";
  pricingUnit: string;
  data: LLMModel;
}
