
import type { TaskType } from "./model.types";

export type QualityRequirement =
  | "frontier"
  | "good_enough"
  | "cheapest";

export interface Workload {
  id: string;
  name: string;

  modelId: string;

  monthlyRequests: number;

  inputTokens: number;
  outputTokens: number;

  taskType: TaskType;
  qualityRequirement: QualityRequirement;

  repeatedPrefixPercent: number;
  batchablePercent: number;
}

export interface OptimizationRequest {
  workloads: Workload[];
}
