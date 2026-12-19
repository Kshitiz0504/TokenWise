
import {
  ChartNoAxesCombined,
  Info,
} from "lucide-react";

import SavingsSummary from "./SavingsSummary";
import CostComparisonChart from "./CostComparisonChart";
import SavingsBreakdownChart from "./SavingsBreakdownChart";
import WorkloadResultCard from "./WorkloadResultCard";
import ResultsCTA from "./ResultsCTA";

import type {
  OptimizationSummary,
} from "../../types/optimization.types";

interface OptimizationResultsProps {
  result: OptimizationSummary;
  onLeadAction?: () => void;
}

export default function OptimizationResults({
  result,
  onLeadAction,
}: OptimizationResultsProps) {

  return (
    <section
      id="optimization-results"
      aria-labelledby="optimization-results-title"
      className="mt-8 scroll-mt-6 space-y-8"
    >

      {/* Report heading */}
      <div className="flex items-start gap-3">

        <div className="rounded-xl bg-teal-100 p-3 text-teal-700">

          <ChartNoAxesCombined size={24} />

        </div>

        <div>

          <h2
            id="optimization-results-title"
            className="text-2xl font-bold tracking-tight text-slate-900"
          >
            Your optimization report
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Estimated savings and recommended strategies
            for your AI workloads.
          </p>

        </div>

      </div>

      {/* Summary */}
      <SavingsSummary result={result} />

      {/* Charts */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">

        <CostComparisonChart result={result} />

        <SavingsBreakdownChart result={result} />

      </div>

      {/* Workload-level recommendations */}
      <section className="space-y-5">

        <div>

          <h2 className="text-xl font-bold text-slate-900">
            Workload recommendations
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Review the recommended strategy and
            alternatives for each workload.
          </p>

        </div>

        {result.workloads.map((workload, index) => (

          <WorkloadResultCard
            key={workload.workloadId}
            workload={workload}
            index={index}
          />

        ))}

      </section>

      {/* Global disclaimer */}
      <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-5">

        <Info
          size={20}
          className="mt-0.5 shrink-0 text-teal-700"
        />

        <div>

          <h3 className="text-sm font-semibold text-slate-900">
            Understanding your estimates
          </h3>

          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            TokenWise calculates savings using stored
            provider pricing, workload characteristics
            and deterministic optimization rules.
            Recommendations are estimates rather than
            guarantees of equivalent model performance.
            Validate model quality before migrating
            production workloads.
          </p>

          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            Caching and batch discounts are included
            only when supported by verified pricing
            metadata. Committed capacity is a
            hypothetical pricing scenario.
          </p>

        </div>

      </div>

      {/* Dynamic CTA */}
      <ResultsCTA
        result={result}
        onAction={onLeadAction}
      />

    </section>
  );
}
