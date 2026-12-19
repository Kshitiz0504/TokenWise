
import {
  ArrowRight,
  TrendingDown,
  Layers,
  GitBranch,
  RefreshCw,
  CheckCircle2,
} from "lucide-react";

import ModelRecommendationTable from "./ModelRecommendationTable";
import OptimizationAssumptions from "./OptimizationAssumptions";

import type {
  WorkloadOptimizationResult,
} from "../../types/optimization.types";

import {
  formatCurrency,
  formatNumber,
  formatPercentage,
} from "../../utils/formatters";

interface WorkloadResultCardProps {
  workload: WorkloadOptimizationResult;
  index: number;
}

const strategies = {
  keep_current: {
    label: "Keep current model",
    icon: CheckCircle2,
  },
  model_replacement: {
    label: "Model replacement",
    icon: RefreshCw,
  },
  model_routing: {
    label: "Intelligent routing",
    icon: GitBranch,
  },
};

export default function WorkloadResultCard({
  workload,
  index,
}: WorkloadResultCardProps) {

  const strategy = strategies[workload.strategy];
  const StrategyIcon = strategy.icon;

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

      {/* Workload header */}
      <div className="border-b border-slate-200 bg-slate-50 p-5 sm:p-6">

        <div className="flex flex-wrap items-start justify-between gap-4">

          <div className="flex items-start gap-3">

            <div className="rounded-xl bg-teal-100 p-3 text-teal-700">
              <Layers size={22} />
            </div>

            <div>
              <p className="text-xs font-medium text-slate-500">
                Workload {index + 1}
              </p>

              <h3 className="mt-1 break-words text-lg font-semibold text-slate-900">
                {workload.workloadName}
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Current model: {workload.originalModelName}
              </p>
            </div>

          </div>

          <span className="inline-flex items-center gap-2 rounded-full bg-teal-100 px-3 py-2 text-xs font-medium text-teal-800">

            <StrategyIcon size={14} />

            {strategy.label}

          </span>

        </div>

      </div>

      <div className="space-y-6 p-5 sm:p-6">

        {/* Cost metrics */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">

          <div className="rounded-xl border border-slate-200 p-4">
            <p className="text-xs text-slate-500">
              Current cost
            </p>

            <p className="mt-2 break-words text-xl font-bold text-slate-900">
              {formatCurrency(workload.originalMonthlyCost)}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              per month
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 p-4">
            <p className="text-xs text-slate-500">
              Optimized cost
            </p>

            <p className="mt-2 break-words text-xl font-bold text-teal-700">
              {formatCurrency(workload.optimizedMonthlyCost)}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              per month
            </p>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <p className="text-xs text-emerald-800">
              Monthly savings
            </p>

            <p className="mt-2 break-words text-xl font-bold text-emerald-700">
              {formatCurrency(workload.monthlySavings)}
            </p>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <p className="text-xs text-emerald-800">
              Cost reduction
            </p>

            <p className="mt-2 flex items-center gap-1 text-xl font-bold text-emerald-700">

              <TrendingDown
                size={18}
                className="shrink-0"
              />

              {formatPercentage(workload.savingsPercent)}

            </p>
          </div>

        </div>

        {/* Recommended strategy */}
        <section className="rounded-xl border border-teal-200 bg-teal-50 p-5">

          <h4 className="font-semibold text-teal-900">
            Recommended strategy
          </h4>

          <p className="mt-2 text-sm leading-relaxed text-teal-800">
            {workload.reason}
          </p>

          {workload.strategy === "model_replacement" &&
            workload.groups.length > 0 && (

              <div className="mt-4 flex flex-wrap items-center gap-3">

                <span className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700">
                  {workload.originalModelName}
                </span>

                <ArrowRight
                  size={18}
                  className="text-teal-700"
                />

                <span className="rounded-lg bg-teal-700 px-3 py-2 text-sm font-medium text-white">
                  {workload.groups[0].modelName}
                </span>

              </div>

          )}

          <p className="mt-4 text-sm font-medium text-teal-900">
            Potential annual savings:{" "}
            {formatCurrency(workload.annualSavings)}
          </p>

        </section>

        {/* Request allocation */}
        <section>

          <h4 className="font-semibold text-slate-900">
            Optimized request allocation
          </h4>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">

            {workload.groups.map((group, groupIndex) => (

              <div
                key={`${group.modelId}-${groupIndex}`}
                className="rounded-xl border border-slate-200 p-4"
              >

                <p className="font-semibold text-slate-900">
                  {group.modelName}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  {formatNumber(group.monthlyRequests)}
                  {" monthly requests"}
                </p>

                <div className="mt-4 space-y-2 text-sm">

                  <div className="flex justify-between gap-3">
                    <span className="text-slate-500">
                      Standard requests
                    </span>

                    <span className="font-medium text-slate-900">
                      {formatNumber(group.standardRequests)}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-slate-500">
                      Batch requests
                    </span>

                    <span className="font-medium text-slate-900">
                      {formatNumber(group.batchRequests)}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3 border-t border-slate-200 pt-3">

                    <span className="text-slate-600">
                      Monthly cost
                    </span>

                    <span className="font-bold text-teal-700">
                      {formatCurrency(group.optimizedMonthlyCost)}
                    </span>

                  </div>

                </div>

              </div>

            ))}

          </div>

        </section>

        <ModelRecommendationTable
          recommendations={workload.recommendations}
        />

        <OptimizationAssumptions
          assumptions={[
            ...workload.assumptions,
            ...workload.groups.flatMap(
              (group) => group.assumptions
            ),
          ]}
        />

      </div>

    </article>
  );
}
