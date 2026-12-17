
import { useState } from "react";
import { Link } from "react-router-dom";

import {
  ArrowLeft,
  Layers,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from "lucide-react";

import { useModels } from "../hooks/useModels";

import WorkloadForm from "../components/optimizer/WorkloadForm";

import type {
  OptimizationRequest,
} from "../types/workload.types";

export default function Optimizer() {
  const {
    models,
    loading,
    error,
    pricingVersion,
    retry,
  } = useModels();

  const [submittedData, setSubmittedData] =
    useState<OptimizationRequest | null>(null);

  function handleAnalyze(data: OptimizationRequest) {
    setSubmittedData(data);

    console.log(
      "Validated optimization request:",
      data
    );
  }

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
            opportunities to reduce spending while
            maintaining your quality requirements.
          </p>

          {!loading && !error && (
            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <CheckCircle2
                size={16}
                className="text-teal-600"
              />

              <span>{models.length} models available</span>

              <span>·</span>

              <span>
                {new Set(
                  models.map((model) => model.provider)
                ).size} providers
              </span>

              <span>·</span>

              <span>
                Pricing snapshot: {pricingVersion}
              </span>
            </div>
          )}
        </div>

        {/* Loading */}
        {loading && (
          <div
            role="status"
            className="rounded-2xl border border-slate-200 bg-white p-12 text-center"
          >
            <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-4 border-teal-600 border-t-transparent" />

            <p className="text-slate-600">
              Loading available AI models...
            </p>
          </div>
        )}

        {/* Error handling */}
        {!loading && error && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 p-6"
          >
            <div className="flex items-center gap-3 text-red-700">
              <AlertCircle size={20} />
              {error}
            </div>

            <button
              onClick={retry}
              className="mt-4 rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white"
            >
              Try again
            </button>
          </div>
        )}

        {/* Main workload form */}
        {!loading && !error && (
          <>
            <WorkloadForm
              models={models}
              onSubmit={handleAnalyze}
            />

            {/* Temporary submission verification */}
            {submittedData && (
              <section
                role="status"
                className="mt-8 rounded-2xl border border-teal-200 bg-teal-50 p-6"
              >
                <div className="flex items-center gap-3 text-teal-800">
                  <CheckCircle2 size={24} />

                  <h2 className="font-semibold">
                    Workload validation successful
                  </h2>
                </div>

                <p className="mt-2 text-sm text-teal-700">
                  {submittedData.workloads.length} workload(s)
                  validated successfully.
                </p>

                <p className="mt-2 text-xs text-teal-700">
                  Cost calculation engine integration
                  is currently under development.
                </p>

                <pre className="mt-4 max-h-80 overflow-auto rounded-xl bg-slate-900 p-4 text-xs text-slate-100">
                  {JSON.stringify(submittedData, null, 2)}
                </pre>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}
