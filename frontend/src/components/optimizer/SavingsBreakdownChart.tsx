
import {
  RefreshCw,
  GitBranch,
  Database,
  Layers,
  Handshake,
} from "lucide-react";

import type {
  OptimizationSummary,
} from "../../types/optimization.types";

import {
  formatCurrency,
  formatPercentage,
} from "../../utils/formatters";

interface SavingsBreakdownChartProps {
  result: OptimizationSummary;
}

export default function SavingsBreakdownChart({
  result,
}: SavingsBreakdownChartProps) {

  const breakdown = result.savingsBreakdown;

  const levers = [
    {
      name: "Model replacement",
      value: breakdown.modelReplacement,
      icon: RefreshCw,
      color: "bg-teal-600",
    },
    {
      name: "Model routing",
      value: breakdown.routing,
      icon: GitBranch,
      color: "bg-indigo-500",
    },
    {
      name: "Prompt caching",
      value: breakdown.caching,
      icon: Database,
      color: "bg-sky-500",
    },
    {
      name: "Batch processing",
      value: breakdown.batch,
      icon: Layers,
      color: "bg-emerald-500",
    },
    {
      name: "Committed capacity",
      value: breakdown.commitment,
      icon: Handshake,
      color: "bg-amber-500",
    },
  ];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">

      <h3 className="text-lg font-semibold text-slate-900">
        Savings breakdown
      </h3>

      <p className="mt-1 text-sm text-slate-500">
        Understand which strategies contribute to your savings.
      </p>

      <div className="mt-6 space-y-5">

        {levers.map((lever) => {

          const Icon = lever.icon;

          const percentage =
            result.monthlySavings > 0
              ? (lever.value / result.monthlySavings) * 100
              : 0;

          return (
            <div key={lever.name}>

              <div className="mb-2 flex items-center justify-between gap-3">

                <div className="flex items-center gap-2 text-sm text-slate-700">

                  <Icon
                    size={16}
                    className="shrink-0 text-slate-500"
                    aria-hidden="true"
                  />

                  {lever.name}

                </div>

                <span className="text-sm font-semibold text-slate-900">
                  {formatCurrency(lever.value)}
                </span>

              </div>

              <div
                className="h-2.5 overflow-hidden rounded-full bg-slate-100"
                role="progressbar"
                aria-label={`${lever.name} share of savings`}
                aria-valuenow={Math.min(
                  100,
                  Math.max(0, percentage)
                )}
                aria-valuemin={0}
                aria-valuemax={100}
              >

                <div
                  className={`h-full rounded-full ${lever.color}`}
                  style={{
                    width: `${Math.min(
                      100,
                      Math.max(0, percentage)
                    )}%`,
                  }}
                />

              </div>

              <p className="mt-1 text-right text-xs text-slate-500">
                {formatPercentage(percentage)}
                {" of savings"}
              </p>

            </div>
          );
        })}

      </div>

      <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-200 pt-4">

        <span className="text-sm font-medium text-slate-700">
          Total monthly savings
        </span>

        <span className="text-xl font-bold text-emerald-700">
          {formatCurrency(result.monthlySavings)}
        </span>

      </div>

      <p className="mt-3 text-xs leading-relaxed text-slate-500">
        Savings reflect the selected strategy.
        Overlapping discounts are not counted twice.
        Committed capacity is a hypothetical scenario.
      </p>

    </section>
  );
}
