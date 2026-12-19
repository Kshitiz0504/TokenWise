
import {
  ArrowDownRight,
  Info,
} from "lucide-react";

import type {
  ModelRecommendation,
} from "../../types/optimization.types";

import {
  formatCurrency,
  formatPercentage,
} from "../../utils/formatters";

interface ModelRecommendationTableProps {
  recommendations: ModelRecommendation[];
}

const providerNames: Record<string, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  google: "Google",
  mistral: "Mistral",
  deepseek: "DeepSeek",
  groq: "Groq",
};

const tierStyles: Record<string, string> = {
  frontier: "bg-violet-50 text-violet-700",
  mid: "bg-blue-50 text-blue-700",
  small: "bg-slate-100 text-slate-700",
};

export default function ModelRecommendationTable({
  recommendations,
}: ModelRecommendationTableProps) {

  if (recommendations.length === 0) {

    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">

        <div className="flex items-start gap-3">

          <Info
            size={18}
            className="mt-0.5 shrink-0 text-slate-500"
          />

          <div>

            <p className="text-sm font-medium text-slate-800">
              No cheaper compatible model found
            </p>

            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Your current model may already be
              cost-efficient for the configured
              quality and token requirements.
            </p>

          </div>

        </div>
      </div>
    );
  }

  return (
    <section>

      <h4 className="font-semibold text-slate-900">
        Top alternative models
      </h4>

      <p className="mt-1 text-xs text-slate-500">
        Ranked by estimated model replacement savings,
        before additional optimization discounts.
      </p>

      <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">

        <table className="w-full min-w-[650px] text-left text-sm">

          <thead className="bg-slate-50 text-xs text-slate-600">

            <tr>
              <th scope="col" className="px-4 py-3">
                Model
              </th>

              <th scope="col" className="px-4 py-3">
                Task quality
              </th>

              <th scope="col" className="px-4 py-3">
                Monthly cost
              </th>

              <th scope="col" className="px-4 py-3">
                Monthly savings
              </th>

              <th scope="col" className="px-4 py-3">
                Reduction
              </th>
            </tr>

          </thead>

          <tbody className="divide-y divide-slate-200">

            {recommendations.map((model, index) => (

              <tr
                key={model.modelId}
                className={
                  index === 0
                    ? "bg-teal-50/50"
                    : "bg-white"
                }
              >

                <td className="px-4 py-4">

                  <p className="font-semibold text-slate-900">
                    {model.modelName}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {providerNames[model.provider] ||
                      model.provider}
                  </p>

                  {index === 0 && (
                    <span className="mt-2 inline-block rounded-full bg-teal-100 px-2 py-1 text-[10px] font-semibold text-teal-800">
                      Lowest listed cost
                    </span>
                  )}

                </td>

                <td className="px-4 py-4">

                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${
                      tierStyles[model.taskTier] ||
                      tierStyles.mid
                    }`}
                  >
                    {model.taskTier}
                  </span>

                </td>

                <td className="whitespace-nowrap px-4 py-4 font-semibold text-slate-900">

                  {formatCurrency(
                    model.alternativeMonthlyCost
                  )}

                </td>

                <td className="whitespace-nowrap px-4 py-4 font-medium text-emerald-700">

                  {formatCurrency(
                    model.monthlySavings
                  )}

                </td>

                <td className="px-4 py-4">

                  <div className="flex items-center gap-1 whitespace-nowrap font-semibold text-emerald-700">

                    <ArrowDownRight
                      size={15}
                      aria-hidden="true"
                    />

                    {formatPercentage(
                      model.savingsPercent
                    )}

                  </div>

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

      <div className="mt-4 space-y-3">

        {recommendations.map((model) => (

          <details
            key={model.modelId}
            className="rounded-xl border border-slate-200 bg-white p-4"
          >

            <summary className="cursor-pointer text-sm font-medium text-slate-800">
              {model.modelName}: reasoning and trade-offs
            </summary>

            <div className="mt-3 space-y-2 text-xs leading-relaxed text-slate-600">

              <p>
                <strong>Why this model:</strong>{" "}
                {model.reason}
              </p>

              <p>
                <strong>Trade-off:</strong>{" "}
                {model.tradeOff}
              </p>

              <p>
                <strong>Potential annual savings:</strong>{" "}
                {formatCurrency(model.annualSavings)}
              </p>

            </div>

          </details>

        ))}

      </div>

    </section>
  );
}
