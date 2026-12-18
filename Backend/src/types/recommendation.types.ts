
import type {
  Provider,
  ModelTier,
} from "./model.types.js";

export interface ModelRecommendation {
  modelId: string;
  modelName: string;
  provider: Provider;
  taskTier: ModelTier;

  currentMonthlyCost: number;
  alternativeMonthlyCost: number;

  monthlySavings: number;
  annualSavings: number;
  savingsPercent: number;

  reason: string;
  tradeOff: string;
}

export interface ModelComparisonResult {
  workloadId: string;
  currentModelId: string;
  currentMonthlyCost: number;

  eligibleModelCount: number;

  recommendations: ModelRecommendation[];

  bestRecommendation: ModelRecommendation | null;
}
