
import { z } from "zod";

export const optimizationWorkloadSchema = z.object({
  id: z.string().trim().min(1).max(100),

  name: z.string().trim().min(1).max(150),

  modelId: z.string().trim().min(1).max(100),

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
});

export const optimizationRequestSchema = z
  .object({
    workloads: z
      .array(optimizationWorkloadSchema)
      .min(1, "At least one workload is required.")
      .max(20, "A maximum of 20 workloads is allowed."),

    options: z
      .object({
        includeCommitment: z
          .boolean()
          .default(false),
      })
      .optional(),
  })
  .superRefine((data, ctx) => {
    const ids = new Set<string>();

    data.workloads.forEach((workload, index) => {
      if (ids.has(workload.id)) {
        ctx.addIssue({
          code: "custom",
          message: "Workload IDs must be unique.",
          path: ["workloads", index, "id"],
        });
      }

      ids.add(workload.id);
    });
  });

export type OptimizationRequestInput = z.infer<
  typeof optimizationRequestSchema
>;
