
import { useState } from "react";
import { Copy, Trash2, Layers } from "lucide-react";

import {
  PROVIDERS,
  TASK_TYPES,
  QUALITY_REQUIREMENTS,
} from "../../constants/workload.constants";

import type {
  LLMModel,
  Provider,
  TaskType,
} from "../../types/model.types";

import type {
  Workload,
  QualityRequirement,
} from "../../types/workload.types";

import type {
  WorkloadErrors,
} from "../../utils/workloadValidation";

interface WorkloadCardProps {
  workload: Workload;
  index: number;
  models: LLMModel[];
  errors?: WorkloadErrors;

  canRemove: boolean;
  canDuplicate: boolean;

  onUpdate: (
    id: string,
    updates: Partial<Omit<Workload, "id">>
  ) => void;

  onRemove: (id: string) => void;
  onDuplicate: (id: string) => void;
}

const inputClass =
  "mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100";

const labelClass =
  "block text-sm font-medium text-slate-700";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;

  return (
    <p role="alert" className="mt-1 text-xs text-red-600">
      {message}
    </p>
  );
}

export default function WorkloadCard({
  workload,
  index,
  models,
  errors = {},
  canRemove,
  canDuplicate,
  onUpdate,
  onRemove,
  onDuplicate,
}: WorkloadCardProps) {
  const selectedModel = models.find(
    (model) => model.id === workload.modelId
  );

  const [provider, setProvider] = useState<Provider>(
    selectedModel?.provider ?? "openai"
  );

  const currentProvider =
    selectedModel?.provider ?? provider;

  const availableModels = models.filter(
    (model) => model.provider === currentProvider
  );

  const update = (
    values: Partial<Omit<Workload, "id">>
  ) => {
    onUpdate(workload.id, values);
  };

  const fieldId = (name: string) =>
    `${workload.id}-${name}`;

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

      {/* Card header */}
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-teal-50 p-3 text-teal-700">
            <Layers size={20} />
          </div>

          <div>
            <h2 className="font-semibold text-slate-900">
              Workload {index + 1}
            </h2>

            <p className="text-xs text-slate-500">
              Configure your LLM usage
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            title="Duplicate workload"
            aria-label={`Duplicate workload ${index + 1}`}
            disabled={!canDuplicate}
            onClick={() => onDuplicate(workload.id)}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-40"
          >
            <Copy size={18} />
          </button>

          <button
            type="button"
            title="Remove workload"
            aria-label={`Remove workload ${index + 1}`}
            disabled={!canRemove}
            onClick={() => onRemove(workload.id)}
            className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>

      <div className="space-y-6 p-5 sm:p-6">

        {/* Workload name */}
        <div>
          <label
            htmlFor={fieldId("name")}
            className={labelClass}
          >
            Workload name
          </label>

          <input
            id={fieldId("name")}
            className={inputClass}
            placeholder="e.g. Customer Support Chatbot"
            value={workload.name}
            maxLength={100}
            onChange={(e) =>
              update({ name: e.target.value })
            }
          />

          <FieldError message={errors.name} />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">

          {/* Provider */}
          <div>
            <label
              htmlFor={fieldId("provider")}
              className={labelClass}
            >
              AI provider
            </label>

            <select
              id={fieldId("provider")}
              className={inputClass}
              value={currentProvider}
              onChange={(e) => {
                setProvider(e.target.value as Provider);
                update({ modelId: "" });
              }}
            >
              {PROVIDERS.map((item) => (
                <option
                  key={item.value}
                  value={item.value}
                >
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          {/* Model */}
          <div>
            <label
              htmlFor={fieldId("model")}
              className={labelClass}
            >
              Current model
            </label>

            <select
              id={fieldId("model")}
              className={inputClass}
              value={workload.modelId}
              onChange={(e) =>
                update({ modelId: e.target.value })
              }
            >
              <option value="">Select a model</option>

              {availableModels.map((model) => (
                <option
                  key={model.id}
                  value={model.id}
                >
                  {model.name}
                </option>
              ))}
            </select>

            <FieldError message={errors.modelId} />
          </div>
        </div>

        {/* Pricing preview */}
        {selectedModel && (
          <div className="rounded-xl border border-teal-100 bg-teal-50/60 p-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-teal-700">
              Current model pricing
            </p>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-slate-500">
                  Standard input / 1M tokens
                </p>

                <p className="mt-1 text-xl font-bold text-slate-900">
                  ${selectedModel.pricing.input}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">
                  Standard output / 1M tokens
                </p>

                <p className="mt-1 text-xl font-bold text-slate-900">
                  ${selectedModel.pricing.output}
                </p>
              </div>
            </div>

            <p className="mt-3 text-xs text-slate-600">
              {selectedModel.pricing.cache
                ? "Cache pricing available"
                : "Cache pricing not established"}
              {" · "}
              {selectedModel.pricing.batch
                ? "Batch pricing available"
                : "Batch pricing not established"}
            </p>

            <a
              href={selectedModel.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-block text-xs font-medium text-teal-700 underline"
            >
              View official pricing
            </a>
          </div>
        )}

        {/* Usage configuration */}
        <div className="grid gap-5 sm:grid-cols-2">

          <div>
            <label
              htmlFor={fieldId("requests")}
              className={labelClass}
            >
              Monthly requests
            </label>

            <input
              id={fieldId("requests")}
              type="number"
              min={1}
              max={1000000000}
              step={1}
              className={inputClass}
              value={workload.monthlyRequests}
              onChange={(e) =>
                update({
                  monthlyRequests: Number(e.target.value),
                })
              }
            />

            <FieldError
              message={errors.monthlyRequests}
            />
          </div>

          <div>
            <label
              htmlFor={fieldId("task")}
              className={labelClass}
            >
              Task type
            </label>

            <select
              id={fieldId("task")}
              className={inputClass}
              value={workload.taskType}
              onChange={(e) =>
                update({
                  taskType: e.target.value as TaskType,
                })
              }
            >
              {TASK_TYPES.map((task) => (
                <option
                  key={task.value}
                  value={task.value}
                >
                  {task.label}
                </option>
              ))}
            </select>

            <FieldError message={errors.taskType} />
          </div>

          <div>
            <label
              htmlFor={fieldId("input")}
              className={labelClass}
            >
              Average input tokens / request
            </label>

            <input
              id={fieldId("input")}
              type="number"
              min={1}
              max={10000000}
              step={1}
              className={inputClass}
              value={workload.inputTokens}
              onChange={(e) =>
                update({
                  inputTokens: Number(e.target.value),
                })
              }
            />

            <FieldError message={errors.inputTokens} />
          </div>

          <div>
            <label
              htmlFor={fieldId("output")}
              className={labelClass}
            >
              Average output tokens / request
            </label>

            <input
              id={fieldId("output")}
              type="number"
              min={0}
              max={10000000}
              step={1}
              className={inputClass}
              value={workload.outputTokens}
              onChange={(e) =>
                update({
                  outputTokens: Number(e.target.value),
                })
              }
            />

            <FieldError message={errors.outputTokens} />
          </div>
        </div>

        {/* Quality requirements */}
        <fieldset>
          <legend className={labelClass}>
            Quality requirement
          </legend>

          <div className="mt-3 grid gap-3 lg:grid-cols-3">
            {QUALITY_REQUIREMENTS.map((quality) => (
              <label
                key={quality.value}
                className={`cursor-pointer rounded-xl border p-4 transition ${
                  workload.qualityRequirement === quality.value
                    ? "border-teal-600 bg-teal-50"
                    : "border-slate-200 hover:border-slate-400"
                }`}
              >
                <div className="flex items-center gap-2">
                  <input
                    type="radio"
                    name={fieldId("quality")}
                    value={quality.value}
                    checked={
                      workload.qualityRequirement ===
                      quality.value
                    }
                    className="accent-teal-600"
                    onChange={(e) =>
                      update({
                        qualityRequirement:
                          e.target.value as QualityRequirement,
                      })
                    }
                  />

                  <span className="text-sm font-semibold text-slate-800">
                    {quality.label}
                  </span>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                  {quality.description}
                </p>
              </label>
            ))}
          </div>
        </fieldset>

        {/* Optimization inputs */}
        <div className="space-y-6 border-t border-slate-100 pt-6">
          <h3 className="font-semibold text-slate-900">
            Optimization opportunities
          </h3>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor={fieldId("prefix")}
                className={labelClass}
              >
                Repeated prompt prefix
              </label>

              <span className="rounded-md bg-teal-50 px-3 py-1 text-sm font-semibold text-teal-700">
                {workload.repeatedPrefixPercent}%
              </span>
            </div>

            <input
              id={fieldId("prefix")}
              type="range"
              min={0}
              max={100}
              step={1}
              value={workload.repeatedPrefixPercent}
              onChange={(e) =>
                update({
                  repeatedPrefixPercent:
                    Number(e.target.value),
                })
              }
              className="mt-3 w-full cursor-pointer accent-teal-600"
            />

            <div className="flex justify-between text-xs text-slate-400">
              <span>0%</span>
              <span>100%</span>
            </div>

            <p className="mt-2 text-xs text-slate-500">
              Percentage of input tokens that repeat
              across requests, such as system prompts
              or shared context.
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor={fieldId("batch")}
                className={labelClass}
              >
                Batchable requests
              </label>

              <span className="rounded-md bg-teal-50 px-3 py-1 text-sm font-semibold text-teal-700">
                {workload.batchablePercent}%
              </span>
            </div>

            <input
              id={fieldId("batch")}
              type="range"
              min={0}
              max={100}
              step={1}
              value={workload.batchablePercent}
              onChange={(e) =>
                update({
                  batchablePercent:
                    Number(e.target.value),
                })
              }
              className="mt-3 w-full cursor-pointer accent-teal-600"
            />

            <div className="flex justify-between text-xs text-slate-400">
              <span>0%</span>
              <span>100%</span>
            </div>

            <p className="mt-2 text-xs text-slate-500">
              Percentage of requests that can tolerate
              asynchronous processing within 24 hours.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
