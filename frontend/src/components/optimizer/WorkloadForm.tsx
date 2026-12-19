
import { useState } from "react";
import type { FormEvent } from "react";

import {
  Plus,
  ArrowRight,
  RotateCcw,
  ShieldCheck,
  AlertCircle,
  Loader2,
} from "lucide-react";

import WorkloadCard from "./WorkloadCard";

import { useWorkloads } from "../../hooks/useWorkloads";

import {
  validateAllWorkloads,
} from "../../utils/workloadValidation";

import {
  MAX_WORKLOADS,
} from "../../constants/workload.constants";

import type {
  LLMModel,
} from "../../types/model.types";

import type {
  OptimizationRequest,
} from "../../types/workload.types";

interface WorkloadFormProps {
  models: LLMModel[];
  onSubmit: (data: OptimizationRequest) => void;
  loading?: boolean;
}

export default function WorkloadForm({
  models,
  onSubmit,
  loading = false,
}: WorkloadFormProps) {
  const {
    workloads,
    addWorkload,
    removeWorkload,
    updateWorkload,
    duplicateWorkload,
    resetWorkloads,
    checkStorage,
    storageError,
    canAddMore,
  } = useWorkloads();

  const [submitted, setSubmitted] = useState(false);

  const validation = validateAllWorkloads(
    workloads,
    models
  );

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
  e.preventDefault();

  if (loading) return;

  setSubmitted(true);

  if (!validation.isValid) {
    return;
  }

  checkStorage();

  onSubmit({
    workloads: workloads.map((workload) => ({
      ...workload,
      name: workload.name.trim(),
    })),
  });
}

  function handleReset() {
    const confirmed = window.confirm(
      "Reset all workloads? Your current configuration will be removed."
    );

    if (!confirmed) return;

    resetWorkloads();
    setSubmitted(false);
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-6"
    >
      {/* Form header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">
            Configure workloads
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            {workloads.length} of {MAX_WORKLOADS} workloads
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-500 hover:bg-slate-100"
        >
          <RotateCcw size={16} />
          Reset form
        </button>
      </div>

      {/* Individual workload cards */}
      {workloads.map((workload, index) => (
        <WorkloadCard
          key={workload.id}
          workload={workload}
          index={index}
          models={models}
          errors={
            submitted
              ? validation.errors[workload.id]
              : undefined
          }
          canRemove={workloads.length > 1}
          canDuplicate={canAddMore}
          onUpdate={updateWorkload}
          onRemove={removeWorkload}
          onDuplicate={duplicateWorkload}
        />
      ))}

      {/* Add workload */}
      <button
        type="button"
        disabled={!canAddMore}
        onClick={addWorkload}
        className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-white p-5 font-medium text-teal-700 transition hover:border-teal-600 hover:bg-teal-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Plus size={20} />

        {canAddMore
          ? "Add another workload"
          : "Maximum workload limit reached"}
      </button>

      {/* Validation summary */}
      {submitted && !validation.isValid && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle size={20} className="shrink-0" />

          <p>
            Please correct the highlighted fields
            before continuing.
          </p>
        </div>
      )}

      {storageError && (
        <p role="alert" className="text-sm text-amber-700">
          {storageError}
        </p>
      )}

      {/* Submission */}

      <button
        type="submit"
        disabled={loading}
        className="flex w-full items-center justify-center gap-3 rounded-xl bg-teal-700 px-6 py-4 font-semibold text-white shadow-sm transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? (
          <>
            <Loader2 size={20} className="animate-spin" />
            Analyzing your workloads...
          </>
        ) : (
          <>
            Analyze &amp; optimize costs
            <ArrowRight size={20} />
          </>
        )}
      </button>


      <div className="flex items-center justify-center gap-2 text-center text-xs text-slate-500">
        <ShieldCheck
          size={16}
          className="shrink-0 text-teal-600"
        />

        Your workload configuration is saved locally
        in your browser when storage is available.
      </div>
    </form>
  );
}
