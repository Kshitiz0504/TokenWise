
import type { TaskType } from "./model.types.js";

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

export interface BaselineCost {
  workloadId: string;
  modelId: string;

  monthlyInputTokens: number;
  monthlyOutputTokens: number;

  inputCost: number;
  outputCost: number;

  monthlyCost: number;
  annualCost: number;
}

export interface OptimizationRequest {
  workloads: Workload[];
}

export interface BaselineReport {
  workloads: BaselineCost[];

  totalMonthlyCost: number;
  totalAnnualCost: number;

  currency: "USD";
}
