
export const DEFAULT_COMMITMENT_DISCOUNT = 0.20;

export interface CommitmentOptimizationResult {
  applied: boolean;

  discountPercent: number;
  committedSharePercent: number;

  originalMonthlyCost: number;
  committedMonthlyCost: number;
  uncommittedMonthlyCost: number;
  optimizedMonthlyCost: number;

  monthlySavings: number;
  annualSavings: number;
  savingsPercent: number;

  assumptions: string[];
  reason: string;
}

export function optimizeCommitment(
  monthlyCost: number,
  committedSharePercent: number = 100,
  discountRate: number = DEFAULT_COMMITMENT_DISCOUNT
): CommitmentOptimizationResult {

  if (
    !Number.isFinite(monthlyCost) ||
    monthlyCost < 0
  ) {
    throw new Error(
      "Monthly cost must be a non-negative finite number."
    );
  }

  if (
    !Number.isFinite(committedSharePercent) ||
    committedSharePercent < 0 ||
    committedSharePercent > 100
  ) {
    throw new Error(
      "Committed share must be between 0 and 100."
    );
  }

  if (
    !Number.isFinite(discountRate) ||
    discountRate < 0 ||
    discountRate >= 1
  ) {
    throw new Error(
      "Discount rate must be between 0 and 1, excluding 1."
    );
  }

  const noOptimization = (
    reason: string
  ): CommitmentOptimizationResult => ({
    applied: false,

    discountPercent: 0,
    committedSharePercent: 0,

    originalMonthlyCost: monthlyCost,
    committedMonthlyCost: 0,
    uncommittedMonthlyCost: monthlyCost,
    optimizedMonthlyCost: monthlyCost,

    monthlySavings: 0,
    annualSavings: 0,
    savingsPercent: 0,

    assumptions: [],
    reason,
  });

  if (
    monthlyCost === 0 ||
    committedSharePercent === 0 ||
    discountRate === 0
  ) {
    return noOptimization(
      "No eligible committed capacity savings."
    );
  }

  const committedShare =
    committedSharePercent / 100;

  const eligibleMonthlyCost =
    monthlyCost * committedShare;

  const uncommittedMonthlyCost =
    monthlyCost - eligibleMonthlyCost;

  const committedMonthlyCost =
    eligibleMonthlyCost * (1 - discountRate);

  const optimizedMonthlyCost =
    committedMonthlyCost +
    uncommittedMonthlyCost;

  const monthlySavings =
    monthlyCost - optimizedMonthlyCost;

  return {
    applied: true,

    discountPercent: discountRate * 100,
    committedSharePercent,

    originalMonthlyCost: monthlyCost,
    committedMonthlyCost,
    uncommittedMonthlyCost,
    optimizedMonthlyCost,

    monthlySavings,
    annualSavings: monthlySavings * 12,

    savingsPercent:
      monthlyCost > 0
        ? (monthlySavings / monthlyCost) * 100
        : 0,

    assumptions: [
      "Committed capacity pricing is a fictional scenario.",
      `Assumed commitment discount: ${discountRate * 100}%.`,
      `${committedSharePercent}% of spending is assumed eligible for commitment.`,
      "Monthly usage is assumed predictable and stable.",
      "Minimum spending requirements and unused capacity penalties are excluded.",
      "Actual negotiated provider pricing may differ.",
      "Compatibility with other discounts must be verified.",
    ],

    reason:
      "Predictable usage may qualify for negotiated committed capacity pricing.",
  };
}
