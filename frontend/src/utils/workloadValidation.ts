
import { z } from "zod";

import { MAX_WORKLOADS } from "../constants/workload.constants";

import type { LLMModel } from "../types/model.types";
import type { Workload } from "../types/workload.types";

export const workloadSchema = z.object({
  id: z.string().min(1),

  name: z
    .string()
    .trim()
    .min(1, "Enter a workload name.")
    .max(100, "Name cannot exceed 100 characters."),

  modelId: z
    .string()
    .min(1, "Select an AI model."),

  monthlyRequests: z
    .number()
    .int("Enter a whole number.")
    .min(1, "Enter at least one monthly request.")
    .max(1000000000, "Monthly request limit exceeded."),

  inputTokens: z
    .number()
    .int("Enter a whole number.")
    .min(1, "Enter at least one input token.")
    .max(10000000, "Input token limit exceeded."),

  outputTokens: z
    .number()
    .int("Enter a whole number.")
    .min(0, "Output tokens cannot be negative.")
    .max(10000000, "Output token limit exceeded."),

  taskType: z.enum([
    "chat",
    "classification",
    "summarization",
    "code_generation",
    "rag",
    "agentic",
  ]),

  qualityRequirement: z.enum([
    "frontier",
    "good_enough",
    "cheapest",
  ]),

  repeatedPrefixPercent: z
    .number()
    .min(0)
    .max(100),

  batchablePercent: z
    .number()
    .min(0)
    .max(100),
});

export const workloadsSchema = z
  .array(workloadSchema)
  .min(1, "Add at least one workload.")
  .max(MAX_WORKLOADS);

export type WorkloadErrors = Partial<
  Record<keyof Workload, string>
>;

export function validateWorkload(
  workload: Workload,
  models: LLMModel[]
): WorkloadErrors {
  const errors: WorkloadErrors = {};

  const result = workloadSchema.safeParse(workload);

  if (!result.success) {
    for (const issue of result.error.issues) {
      const field = issue.path[0] as keyof Workload;

      if (!errors[field]) {
        errors[field] = issue.message;
      }
    }
  }

  const model = models.find(
    (item) => item.id === workload.modelId
  );

  if (workload.modelId && !model) {
    errors.modelId =
      "The selected model is unavailable.";
  }

  if (model) {
    if (
      model.contextWindow !== null &&
      workload.inputTokens + workload.outputTokens >
        model.contextWindow
    ) {
      errors.inputTokens =
        "Combined tokens exceed the model context window.";
    }

    if (
      model.maxOutputTokens !== null &&
      workload.outputTokens > model.maxOutputTokens
    ) {
      errors.outputTokens =
        "Output exceeds the model's maximum output limit.";
    }

    const unsupportedPricing =
      model.contextPricingRules
        .filter(
          (rule) =>
            workload.inputTokens > rule.aboveInputTokens
        )
        .sort(
          (a, b) =>
            b.aboveInputTokens - a.aboveInputTokens
        )[0];

    if (
      unsupportedPricing &&
      unsupportedPricing.pricing === null
    ) {
      errors.inputTokens =
        "Pricing is not verified for this input length.";
    }
  }

  return errors;
}

export function validateAllWorkloads(
  workloads: Workload[],
  models: LLMModel[]
) {
  const errors: Record<string, WorkloadErrors> = {};

  for (const workload of workloads) {
    const workloadErrors = validateWorkload(
      workload,
      models
    );

    if (Object.keys(workloadErrors).length > 0) {
      errors[workload.id] = workloadErrors;
    }
  }

  const uniqueIds = new Set(
    workloads.map((workload) => workload.id)
  );

  return {
    isValid:
      workloads.length > 0 &&
      workloads.length <= MAX_WORKLOADS &&
      uniqueIds.size === workloads.length &&
      Object.keys(errors).length === 0,

    errors,
  };
}
