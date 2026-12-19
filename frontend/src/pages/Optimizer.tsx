
import { useEffect } from "react";
import { Link } from "react-router-dom";

import {
  ArrowLeft,
  Layers,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Calculator,
  Loader2,
} from "lucide-react";

import { useModels } from "../hooks/useModels";
import { useOptimization } from "../hooks/useOptimization";

import WorkloadForm from "../components/optimizer/WorkloadForm";
import OptimizationResults from "../components/optimizer/OptimizationResults";

import type {
  OptimizationRequest,
} from "../types/workload.types";

export default function Optimizer() {

  const {
    models,
    loading: modelsLoading,
    error: modelsError,
    pricingVersion,
    retry,
  } = useModels();

  const {
    result,
    loading: calculationLoading,
    error: calculationError,
    calculateOptimization,
    clearResults,
  } = useOptimization();

  function handleAnalyze(
    data: OptimizationRequest
  ) {

    void calculateOptimization(data, {
      includeCommitment: false,
    });

  }

  // Scroll to the report after successful optimization.
  useEffect(() => {

    if (result) {

      document
        .getElementById("optimization-results")
        ?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });

    }

  }, [result]);

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Navigation */}
      <header className="border-b border-slate-200 bg-white">

        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">

          <Link
            to="/"
            className="flex items-center gap-2"
          >

            <div className="rounded-xl bg-teal-700 p-2.5 text-white">
              <Layers size={22} />
            </div>

            <span className="text-xl font-bold text-slate-900">
              Token<span className="text-teal-600">Wise</span>
            </span>

          </Link>

          <Link
            to="/"
            className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-teal-700"
          >

            <ArrowLeft size={16} />

            Back to home

          </Link>

        </div>

      </header>

      <main className="mx-auto max-w-5xl px-5 py-10 sm:py-14">

        {/* Page introduction */}
        <div className="mb-8">

          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-4 py-2 text-xs font-medium text-teal-700">

            <Sparkles size={14} />

            AI cost optimization

          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Optimize your AI costs
          </h1>

          <p className="mt-3 max-w-2xl leading-relaxed text-slate-600">
            Configure your LLM workloads to discover
            opportunities to reduce spending based on
            your quality requirements.
          </p>

          {!modelsLoading && !modelsError && (

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-500">

              <CheckCircle2
                size={16}
                className="text-teal-600"
              />

              <span>
                {models.length} models available
              </span>

              <span>·</span>

              <span>
                {new Set(
                  models.map(
                    (model) => model.provider
                  )
                ).size} providers
              </span>

              <span>·</span>

              <span>
                Pricing snapshot: {pricingVersion}
              </span>

            </div>

          )}

        </div>

        {/* Model loading */}
        {modelsLoading && (

          <div
            role="status"
            className="rounded-2xl border border-slate-200 bg-white p-12 text-center"
          >

            <Loader2
              size={36}
              className="mx-auto mb-4 animate-spin text-teal-600"
            />

            <p className="text-slate-600">
              Loading available AI models...
            </p>

          </div>

        )}

        {/* Model API error */}
        {!modelsLoading && modelsError && (

          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 p-6"
          >

            <div className="flex items-center gap-3 text-red-700">

              <AlertCircle size={20} />

              {modelsError}

            </div>

            <button
              type="button"
              onClick={retry}
              className="mt-4 rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white"
            >

              Try again

            </button>

          </div>

        )}

        {/* Workload form */}
        {!modelsLoading && !modelsError && (

          <>

            <WorkloadForm
              models={models}
              onSubmit={handleAnalyze}
              loading={calculationLoading}
            />

            {/* Optimization loading */}
            {calculationLoading && (

              <section
                role="status"
                className="mt-8 rounded-2xl border border-teal-200 bg-white p-10 text-center"
              >

                <div className="relative mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-50">

                  <Calculator
                    size={28}
                    className="text-teal-700"
                  />

                  <Loader2
                    size={64}
                    className="absolute inset-0 animate-spin text-teal-500"
                  />

                </div>

                <h2 className="text-lg font-semibold text-slate-900">
                  Optimizing your AI expenditure
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Comparing eligible models and evaluating
                  caching, batch processing and routing
                  opportunities.
                </p>

              </section>

            )}

            {/* Optimization error */}
            {calculationError &&
              !calculationLoading && (

                <section
                  role="alert"
                  className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6"
                >

                  <div className="flex items-start gap-3">

                    <AlertCircle
                      size={22}
                      className="mt-0.5 shrink-0 text-red-600"
                    />

                    <div>

                      <h2 className="font-semibold text-red-800">
                        Unable to optimize costs
                      </h2>

                      <p className="mt-2 break-words text-sm text-red-700">
                        {calculationError}
                      </p>

                      <p className="mt-2 text-xs text-red-600">
                        Review your workload configuration
                        and submit it again.
                      </p>

                      <button
                        type="button"
                        onClick={clearResults}
                        className="mt-4 rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-100"
                      >

                        Dismiss

                      </button>

                    </div>

                  </div>

                </section>

            )}

            {/* Optimization results */}
            {result && !calculationLoading && (

              <div className="mt-8">

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-teal-200 bg-teal-50 p-4">

                  <div className="flex items-center gap-2 text-sm font-medium text-teal-800">

                    <CheckCircle2 size={20} />

                    Optimization completed successfully

                  </div>

                  <button
                    type="button"
                    onClick={clearResults}
                    className="rounded-lg border border-teal-200 bg-white px-3 py-2 text-xs font-medium text-teal-700 hover:bg-teal-100"
                  >

                    Clear results

                  </button>

                </div>

                <p className="mt-3 text-xs text-slate-500">
                  Results reflect the last submitted
                  workload configuration. Submit again
                  after making changes.
                </p>

                <OptimizationResults result={result} />

              </div>

            )}

          </>

        )}

      </main>

    </div>
  );
}
