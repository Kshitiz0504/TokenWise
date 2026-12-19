
import {
  Wallet,
  TrendingDown,
  PiggyBank,
  CalendarDays,
  ArrowDownRight,
} from "lucide-react";

import type {
  OptimizationSummary,
} from "../../types/optimization.types";

import {
  formatCurrency,
  formatPercentage,
  formatNumber,
} from "../../utils/formatters";

interface SavingsSummaryProps {
  result: OptimizationSummary;
}

export default function SavingsSummary({
  result,
}: SavingsSummaryProps) {

  const metrics = [
    {
      label: "Current monthly cost",
      value: formatCurrency(result.originalMonthlyCost),
      icon: Wallet,
      iconStyle: "bg-slate-100 text-slate-600",
      valueStyle: "text-slate-900",
    },
    {
      label: "Optimized monthly cost",
      value: formatCurrency(result.optimizedMonthlyCost),
      icon: TrendingDown,
      iconStyle: "bg-teal-50 text-teal-700",
      valueStyle: "text-slate-900",
    },
    {
      label: "Monthly savings",
      value: formatCurrency(result.monthlySavings),
      icon: PiggyBank,
      iconStyle: "bg-emerald-50 text-emerald-700",
      valueStyle: "text-emerald-700",
    },
    {
      label: "Annual savings",
      value: formatCurrency(result.annualSavings),
      icon: CalendarDays,
      iconStyle: "bg-emerald-50 text-emerald-700",
      valueStyle: "text-emerald-700",
    },
  ];

  return (
    <section className="space-y-5">

      <div className="overflow-hidden rounded-2xl bg-slate-900 p-6 text-white sm:p-8">

        <div className="flex flex-wrap items-center justify-between gap-5">

          <div>

            <p className="text-sm font-medium text-teal-300">
              Estimated cost reduction
            </p>

            <div className="mt-2 flex items-center gap-3">

              <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">
                {formatPercentage(result.savingsPercent)}
              </h2>

              <ArrowDownRight
                size={36}
                className="text-teal-300"
                aria-hidden="true"
              />

            </div>

            <p className="mt-3 text-sm text-slate-300">
              {result.totalWorkloads} workload(s) analyzed
              {" · "}
              {formatNumber(result.totalMonthlyRequests)}
              {" monthly requests"}
            </p>

          </div>

          <div className="rounded-xl border border-white/10 bg-white/5 px-5 py-4">

            <p className="text-xs text-slate-300">
              Potential annual savings
            </p>

            <p className="mt-2 text-2xl font-bold text-teal-300">
              {formatCurrency(result.annualSavings)}
            </p>

          </div>

        </div>

        <div
          className="mt-6 h-2.5 overflow-hidden rounded-full bg-white/10"
          role="progressbar"
          aria-label="Estimated cost reduction"
          aria-valuenow={Math.min(
            100,
            Math.max(0, result.savingsPercent)
          )}
          aria-valuemin={0}
          aria-valuemax={100}
        >

          <div
            className="h-full rounded-full bg-teal-400 transition-all duration-500"
            style={{
              width: `${Math.min(
                100,
                Math.max(0, result.savingsPercent)
              )}%`,
            }}
          />

        </div>

        <p className="mt-3 text-xs text-slate-400">
          Estimates depend on workload assumptions,
          stored provider pricing and model suitability.
        </p>

      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

        {metrics.map((metric) => {

          const Icon = metric.icon;

          return (
            <div
              key={metric.label}
              className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >

              <div
                className={`mb-4 inline-flex rounded-xl p-3 ${metric.iconStyle}`}
              >
                <Icon size={22} aria-hidden="true" />
              </div>

              <p className="text-sm text-slate-500">
                {metric.label}
              </p>

              <p
                className={`mt-2 break-words text-2xl font-bold tracking-tight ${metric.valueStyle}`}
              >
                {metric.value}
              </p>

            </div>
          );
        })}

      </div>

    </section>
  );
}
