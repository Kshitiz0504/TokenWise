
import {
  CalendarDays,
  Bell,
  Mail,
  ArrowRight,
} from "lucide-react";

import type {
  OptimizationSummary,
} from "../../types/optimization.types";

import {
  formatCurrency,
} from "../../utils/formatters";

interface ResultsCTAProps {
  result: OptimizationSummary;
  onAction?: () => void;
}

export default function ResultsCTA({
  result,
  onAction,
}: ResultsCTAProps) {

  const configurations = {

    book_consultation: {
      icon: CalendarDays,

      title: "Unlock greater AI cost savings",

      description:
        `Your workloads could save approximately ${
          formatCurrency(result.monthlySavings)
        } every month. Explore these opportunities with the Meterline team.`,

      buttonLabel: "Request a consultation",
    },

    price_alert: {
      icon: Bell,

      title: "Stay ahead of AI pricing changes",

      description:
        "Your current configuration appears relatively cost-efficient within our evaluated strategies. Receive updates when cheaper alternatives become available.",

      buttonLabel: "Notify me about price drops",
    },

    view_recommendations: {
      icon: Mail,

      title: "Keep your optimization report",

      description:
        "Receive your estimated savings, recommended models and optimization assumptions in one convenient report.",

      buttonLabel: "Email my report",
    },

  };

  const config =
    configurations[result.callToAction];

  const Icon = config.icon;

  return (
    <section className="rounded-2xl bg-slate-900 p-6 text-white sm:p-8">

      <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">

        <div className="rounded-2xl bg-white/10 p-4 text-teal-300">
          <Icon size={28} />
        </div>

        <div className="min-w-0 flex-1">

          <h3 className="text-xl font-semibold">
            {config.title}
          </h3>

          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            {config.description}
          </p>

        </div>

      </div>

      <button
        type="button"
        onClick={onAction}
        disabled={!onAction}
        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-400 px-5 py-3 font-semibold text-slate-900 transition hover:bg-teal-300 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >

        {config.buttonLabel}

        <ArrowRight size={18} />

      </button>

      {!onAction && (

        <p className="mt-3 text-xs text-slate-400">
          Report delivery and signup are not yet available.
        </p>

      )}

    </section>
  );
}
