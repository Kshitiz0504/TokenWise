
export type OptimizationStrategy =
  | "keep_current"
  | "model_replacement"
  | "model_routing";

export interface SavingsBreakdown {
  modelReplacement: number;
  routing: number;
  caching: number;
  batch: number;
  commitment: number;
}

export interface OptimizationOptions {
  includeCommitment?: boolean;
}

export interface ModelRecommendation {
  modelId: string;
  modelName: string;
  provider: string;

  taskTier: "frontier" | "mid" | "small";

  currentMonthlyCost: number;
  alternativeMonthlyCost: number;

  monthlySavings: number;
  annualSavings: number;
  savingsPercent: number;

  reason: string;
  tradeOff: string;
}

export interface OptimizedWorkloadGroup {
  modelId: string;
  modelName: string;

  monthlyRequests: number;
  standardRequests: number;
  batchRequests: number;

  baselineMonthlyCost: number;
  optimizedMonthlyCost: number;

  cachingSavings: number;
  batchSavings: number;
  commitmentSavings: number;

  assumptions: string[];
}

export interface WorkloadOptimizationResult {
  workloadId: string;
  workloadName: string;

  originalModelId: string;
  originalModelName: string;

  strategy: OptimizationStrategy;

  originalMonthlyCost: number;
  optimizedMonthlyCost: number;

  monthlySavings: number;
  annualSavings: number;
  savingsPercent: number;

  savingsBreakdown: SavingsBreakdown;

  recommendations: ModelRecommendation[];

  groups: OptimizedWorkloadGroup[];

  assumptions: string[];
  reason: string;
}

export interface OptimizationSummary {
  currency: "USD";

  totalWorkloads: number;
  totalMonthlyRequests: number;

  originalMonthlyCost: number;
  optimizedMonthlyCost: number;

  originalAnnualCost: number;
  optimizedAnnualCost: number;

  monthlySavings: number;
  annualSavings: number;
  savingsPercent: number;

  savingsBreakdown: SavingsBreakdown;

  workloads: WorkloadOptimizationResult[];

  callToAction:
    | "book_consultation"
    | "price_alert"
    | "view_recommendations";
}

export interface OptimizationApiResponse {
  success: true;
  message: string;
  data: OptimizationSummary;
}

export interface OptimizationApiError {
  success: false;
  code: string;
  message: string;

  errors?: {
    field: string;
    message: string;
  }[];
}
