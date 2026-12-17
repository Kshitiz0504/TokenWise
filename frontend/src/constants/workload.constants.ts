
import type {
  Provider,
  TaskType,
} from "../types/model.types";

import type {
  QualityRequirement,
  Workload,
} from "../types/workload.types";

export const PROVIDERS: {
  value: Provider;
  label: string;
}[] = [
  { value: "openai", label: "OpenAI" },
  { value: "anthropic", label: "Anthropic" },
  { value: "google", label: "Google Gemini" },
  { value: "mistral", label: "Mistral AI" },
  { value: "deepseek", label: "DeepSeek" },
  { value: "groq", label: "Groq" },
];

export const TASK_TYPES: {
  value: TaskType;
  label: string;
}[] = [
  { value: "chat", label: "Chat / Conversation" },
  {
    value: "classification",
    label: "Classification / Extraction",
  },
  {
    value: "summarization",
    label: "Summarization",
  },
  {
    value: "code_generation",
    label: "Code Generation",
  },
  {
    value: "rag",
    label: "RAG / Question Answering",
  },
  {
    value: "agentic",
    label: "Agentic / Multi-step",
  },
];

export const QUALITY_REQUIREMENTS: {
  value: QualityRequirement;
  label: string;
  description: string;
}[] = [
  {
    value: "frontier",
    label: "Must stay frontier",
    description:
      "Maintain the highest level of model capability.",
  },
  {
    value: "good_enough",
    label: "Good enough is fine",
    description:
      "Balance model quality with lower costs.",
  },
  {
    value: "cheapest",
    label: "Cheapest that works",
    description:
      "Prioritize cost while meeting task requirements.",
  },
];

export const MAX_WORKLOADS = 20;

export const WORKLOAD_STORAGE_KEY =
  "tokenwise_workloads_v1";

export function createDefaultWorkload(): Workload {
  return {
    id: crypto.randomUUID(),
    name: "",
    modelId: "",
    monthlyRequests: 10000,
    inputTokens: 1000,
    outputTokens: 500,
    taskType: "chat",
    qualityRequirement: "good_enough",
    repeatedPrefixPercent: 0,
    batchablePercent: 0,
  };
}
