
import {
  DollarSign,
  CalendarDays,
  Activity,
  Layers,
  ExternalLink,
  BarChart3,
  Info,
} from "lucide-react";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import type { BaselineSummary } from "../../types/cost.types";

interface BaselineResultsProps {
  result: BaselineSummary;
}

const COLORS = ["#0d9488", "#94a3b8"];

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

function formatCompact(value: number): string {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(value);
}

export default function BaselineResults({
  result,
}: BaselineResultsProps) {
  const totalTokens =
    result.totalMonthlyInputTokens +
    result.totalMonthlyOutputTokens;

  const chartData = [
    {
      name: "Input tokens",
      value: result.totalMonthlyInputCost,
    },
    {
      name: "Output tokens",
      value: result.totalMonthlyOutputCost,
    },
  ];

  const metrics = [
    {
      label: "Monthly expenditure",
      value: formatCurrency(result.totalMonthlyCost),
      description: "Estimated standard API cost",
      icon: DollarSign,
    },
    {
      label: "Annual expenditure",
      value: formatCurrency(result.totalAnnualCost),
      description: "Projected over 12 months",
      icon: CalendarDays,
    },
    {
      label: "Monthly requests",
      value: formatNumber(result.totalMonthlyRequests),
      description: `${result.totalWorkloads} configured workload(s)`,
      icon: Activity,
    },
    {
      label: "Monthly tokens",
      value: formatCompact(totalTokens),
      description: "Combined input and output",
      icon: Layers,
    },
  ];

  return (
    <section
      id="baseline-results"
      className="mt-10 space-y-6"
      aria-labelledby="baseline-heading"
    >
      {/* Section heading */}
      <div>
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-teal-50 p-3 text-teal-700">
            <BarChart3 size={24} />
          </div>

          <div>
            <h2
              id="baseline-heading"
              className="text-2xl font-bold text-slate-900"
            >
              Your AI cost analysis
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Estimated expenditure across your configured workloads.
            </p>
          </div>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric, index) => {
          const Icon = metric.icon;

          return (
            <div
              key={metric.label}
              className={`rounded-2xl border p-5 ${
                index === 0
                  ? "border-teal-200 bg-teal-50"
                  : "border-slate-200 bg-white"
              }`}
            >
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm font-medium text-slate-600">
                  {metric.label}
                </p>

                <Icon
                  size={20}
                  className="text-teal-700"
                />
              </div>

              <p className="break-words text-2xl font-bold text-slate-900">
                {metric.value}
              </p>

              <p className="mt-2 text-xs text-slate-500">
                {metric.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Cost distribution */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h3 className="text-lg font-semibold text-slate-900">
            Monthly cost breakdown
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Distribution of input and output token costs.
          </p>

          {result.totalMonthlyCost > 0 ? (
            <div className="relative mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={70}
                    outerRadius={100}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {chartData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={COLORS[index]}
                      />
                    ))}
                  </Pie>

                  <Tooltip
                    formatter={(value) =>
                      formatCurrency(Number(value ?? 0))
                    }
                  />
                </PieChart>
              </ResponsiveContainer>

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-xl font-bold text-slate-900">
                  {formatCurrency(result.totalMonthlyCost)}
                </p>

                <p className="text-xs text-slate-500">
                  Monthly cost
                </p>
              </div>
            </div>
          ) : (
            <div className="flex h-64 items-center justify-center text-sm text-slate-500">
              No token expenditure to display.
            </div>
          )}

          <div className="space-y-3">
            {chartData.map((entry, index) => (
              <div
                key={entry.name}
                className="flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{
                      backgroundColor: COLORS[index],
                    }}
                  />

                  <span className="text-sm text-slate-600">
                    {entry.name}
                  </span>
                </div>

                <span className="font-semibold text-slate-900">
                  {formatCurrency(entry.value)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Token usage */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h3 className="text-lg font-semibold text-slate-900">
            Token consumption
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Monthly usage across all workloads.
          </p>

          <div className="mt-8 space-y-8">
            {[
              {
                label: "Input tokens",
                value: result.totalMonthlyInputTokens,
                color: "bg-teal-600",
              },
              {
                label: "Output tokens",
                value: result.totalMonthlyOutputTokens,
                color: "bg-slate-400",
              },
            ].map((item) => {
              const percentage =
                totalTokens > 0
                  ? (item.value / totalTokens) * 100
                  : 0;

              return (
                <div key={item.label}>
                  <div className="mb-3 flex justify-between gap-2">
                    <span className="text-sm font-medium text-slate-600">
                      {item.label}
                    </span>

                    <span className="font-semibold text-slate-900">
                      {formatNumber(item.value)}
                    </span>
                  </div>

                  <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${item.color}`}
                      style={{
                        width: `${percentage}%`,
                      }}
                    />
                  </div>

                  <p className="mt-2 text-xs text-slate-500">
                    {percentage.toFixed(1)}% of total tokens
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-8 rounded-xl bg-slate-50 p-4">
            <p className="text-sm text-slate-500">
              Total monthly token consumption
            </p>

            <p className="mt-1 text-2xl font-bold text-slate-900">
              {formatNumber(totalTokens)}
            </p>
          </div>
        </div>
      </div>

      {/* Individual workload results */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h3 className="text-lg font-semibold text-slate-900">
          Workload cost breakdown
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Understand where your AI expenditure comes from.
        </p>

        <div className="mt-5 space-y-4">
          {result.workloads.map((workload) => (
            <article
              key={workload.workloadId}
              className="rounded-xl border border-slate-200 p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h4 className="font-semibold text-slate-900">
                    {workload.workloadName}
                  </h4>

                  <p className="mt-1 text-sm text-slate-500">
                    {workload.modelName}
                  </p>

                  <span className="mt-2 inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                    {workload.pricing.pricingType === "standard"
                      ? "Standard pricing"
                      : "Long-context pricing"}
                  </span>
                </div>

                <div>
                  <p className="text-2xl font-bold text-teal-700">
                    {formatCurrency(workload.monthlyCost)}
                  </p>

                  <p className="text-xs text-slate-500">
                    per month
                  </p>
                </div>
              </div>

              <div className="mt-5 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  {
                    label: "Monthly requests",
                    value: formatNumber(workload.monthlyRequests),
                  },
                  {
                    label: "Input cost",
                    value: formatCurrency(workload.monthlyInputCost),
                  },
                  {
                    label: "Output cost",
                    value: formatCurrency(workload.monthlyOutputCost),
                  },
                  {
                    label: "Annual cost",
                    value: formatCurrency(workload.annualCost),
                  },
                ].map((item) => (
                  <div key={item.label}>
                    <p className="text-xs text-slate-500">
                      {item.label}
                    </p>

                    <p className="mt-1 font-semibold text-slate-900">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-4 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
                <div className="flex flex-wrap gap-x-5 gap-y-2">
                  <span>
                    Input: ${workload.pricing.inputPricePerMillion}/1M
                  </span>

                  <span>
                    Output: ${workload.pricing.outputPricePerMillion}/1M
                  </span>

                  <span>
                    Verified: {workload.pricing.lastVerified}
                  </span>
                </div>

                <a
                  href={workload.pricing.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1 font-medium text-teal-700 hover:underline"
                >
                  View official pricing
                  <ExternalLink size={12} />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Calculation disclaimer */}
      <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
        <Info
          size={20}
          className="mt-0.5 shrink-0 text-blue-700"
        />

        <div>
          <p className="text-sm font-semibold text-blue-900">
            About this estimate
          </p>

          <p className="mt-1 text-sm leading-relaxed text-blue-800">
            These estimates use published token pricing and your
            supplied workload configuration. They exclude taxes,
            existing contractual discounts, additional API charges,
            and optimization savings.
          </p>
        </div>
      </div>
    </section>
  );
}
