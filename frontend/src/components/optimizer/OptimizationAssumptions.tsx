
import {
  Info,
  CheckCircle2,
} from "lucide-react";

interface OptimizationAssumptionsProps {
  assumptions: string[];
}

export default function OptimizationAssumptions({
  assumptions,
}: OptimizationAssumptionsProps) {

  const uniqueAssumptions = [
    ...new Set(assumptions),
  ];

  return (
    <section className="rounded-xl border border-slate-200 bg-slate-50 p-5">

      <div className="flex items-center gap-2">

        <Info
          size={19}
          className="text-teal-700"
          aria-hidden="true"
        />

        <h4 className="font-semibold text-slate-900">
          Assumptions and limitations
        </h4>

      </div>

      {uniqueAssumptions.length > 0 && (

        <ul className="mt-4 space-y-3">

          {uniqueAssumptions.map((assumption) => (

            <li
              key={assumption}
              className="flex items-start gap-2 text-xs leading-relaxed text-slate-600"
            >

              <CheckCircle2
                size={15}
                className="mt-0.5 shrink-0 text-teal-600"
                aria-hidden="true"
              />

              <span>{assumption}</span>

            </li>

          ))}

        </ul>

      )}

      <div className="mt-4 border-t border-slate-200 pt-4 text-xs leading-relaxed text-slate-500">

        All savings are estimates based on stored
        provider prices and supplied workload data.
        Actual costs may vary due to token usage,
        latency, pricing changes and model quality.
        Unverified discounts are excluded.

      </div>

    </section>
  );
}
