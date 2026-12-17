
export interface AppliedPricing {
  inputPricePerMillion: number;
  outputPricePerMillion: number;

  pricingType: "standard" | "long_context";

  sourceUrl: string;
  lastVerified: string;
}

export interface BaselineWorkloadCost {
  workloadId: string;
  workloadName: string;

  modelId: string;
  modelName: string;

  monthlyRequests: number;

  monthlyInputTokens: number;
  monthlyOutputTokens: number;
  monthlyTotalTokens: number;

  pricing: AppliedPricing;

  monthlyInputCost: number;
  monthlyOutputCost: number;

  monthlyCost: number;
  annualCost: number;
}

export interface BaselineSummary {
  currency: "USD";

  totalWorkloads: number;

  totalMonthlyRequests: number;

  totalMonthlyInputTokens: number;
  totalMonthlyOutputTokens: number;

  totalMonthlyInputCost: number;
  totalMonthlyOutputCost: number;

  totalMonthlyCost: number;
  totalAnnualCost: number;

  workloads: BaselineWorkloadCost[];
}

export interface BaselineResponse {
  success: boolean;
  message: string;
  data: BaselineSummary;
}

export interface OptimizationErrorResponse {
  success: false;
  code: string;
  message: string;

  errors?: {
    field: string;
    message: string;
  }[];
}
