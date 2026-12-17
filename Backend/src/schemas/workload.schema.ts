import { z } from "zod";

export const workloadSchema = z
  .object({
    id: z.string().uuid(),

    name: z
      .string()
      .trim()
      .min(1, "Workload name is required.")
      .max(100),

    modelId: z
      .string()
      .min(1, "Model ID is required.")
      .max(150),

    monthlyRequests: z
      .number()
      .int()
      .min(1)
      .max(1_000_000_000),

    inputTokens: z
      .number()
      .int()
      .min(1)
      .max(10_000_000),

    outputTokens: z
      .number()
      .int()
      .min(0)
      .max(10_000_000),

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
  })
  .strict();

export const optimizationRequestSchema = z
  .object({
    workloads: z
      .array(workloadSchema)
      .min(1, "At least one workload is required.")
      .max(20, "Maximum 20 workloads are allowed."),
  })
  .strict()
  .superRefine((data, ctx) => {
    const ids = new Set<string>();

    data.workloads.forEach((workload, index) => {
      if (ids.has(workload.id)) {
        ctx.addIssue({
          code: "custom",
          message: "Duplicate workload ID.",
          path: ["workloads", index, "id"],
        });
      }

      ids.add(workload.id);
    });
  });

export type ValidatedWorkload = z.infer<
  typeof workloadSchema
>;

export type ValidatedOptimizationRequest = z.infer<
  typeof optimizationRequestSchema
>;