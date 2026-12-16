
import {
  ArrowRight,
  TrendingDown,
  CheckCircle2,
  Sparkles,
  BarChart3,
} from "lucide-react";

import { Link } from "react-router-dom";

const Hero = () => {
  return (
    <section className="relative overflow-hidden bg-slate-50">

      <div className="pointer-events-none absolute right-0 top-0 h-96 w-96 rounded-full bg-teal-100 opacity-50 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 py-20 lg:grid-cols-2 lg:py-28">

        {/* Left content */}
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-4 py-2 text-xs font-semibold text-teal-800">
            <Sparkles size={14} />
            Smarter AI spending starts here
          </div>

          <h1 className="text-5xl font-bold leading-tight tracking-tight text-slate-900 sm:text-6xl">
            Stop overpaying for AI.
            <span className="mt-2 block text-teal-600">
              Start optimizing.
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600">
            Analyze your LLM workloads, compare model pricing,
            and discover smarter ways to reduce API costs
            while respecting your quality requirements.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              to="/optimizer"
              className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-6 py-4 font-semibold text-white shadow-lg shadow-teal-100 transition hover:bg-teal-800"
            >
              Analyze my AI costs
              <ArrowRight size={18} />
            </Link>

            <a
              href="#sample-report"
              className="rounded-xl border border-slate-300 bg-white px-6 py-4 font-semibold text-slate-700 transition hover:border-teal-600"
            >
              View sample report
            </a>
          </div>

          <div className="mt-7 flex flex-wrap gap-5 text-sm text-slate-600">
            <span className="flex items-center gap-2">
              <CheckCircle2 size={16} className="text-teal-600" />
              Free analysis
            </span>

            <span className="flex items-center gap-2">
              <CheckCircle2 size={16} className="text-teal-600" />
              No signup required
            </span>
          </div>
        </div>

        {/* Right dashboard preview */}
        <div
          id="sample-report"
          className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-teal-50 p-3 text-teal-700">
                <BarChart3 size={22} />
              </div>

              <div>
                <h2 className="font-bold">Cost overview</h2>
                <p className="text-xs text-slate-500">
                  Illustrative sample report
                </p>
              </div>
            </div>

            <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
              65% potential savings
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs text-slate-500">
                Current monthly
              </p>
              <p className="mt-2 text-2xl font-bold">$2,400</p>
            </div>

            <div className="rounded-xl bg-teal-50 p-4">
              <p className="text-xs text-teal-800">
                Optimized monthly
              </p>
              <p className="mt-2 text-2xl font-bold text-teal-700">
                $840
              </p>
            </div>

            <div className="rounded-xl bg-green-50 p-4">
              <p className="text-xs text-green-800">
                Annual savings
              </p>
              <p className="mt-2 text-2xl font-bold text-green-700">
                $18,720
              </p>
            </div>
          </div>

          <div className="mt-8 space-y-5">
            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span className="text-slate-600">
                  Current spending
                </span>
                <span className="font-semibold">$2,400</span>
              </div>
              <div className="h-3 rounded-full bg-slate-200">
                <div className="h-full w-full rounded-full bg-slate-400" />
              </div>
            </div>

            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span className="text-slate-600">
                  Optimized spending
                </span>
                <span className="font-semibold">$840</span>
              </div>
              <div className="h-3 rounded-full bg-slate-100">
                <div className="h-full w-[35%] rounded-full bg-teal-600" />
              </div>
            </div>
          </div>

          <div className="mt-7 flex items-center gap-3 rounded-xl border border-green-100 bg-green-50 p-4">
            <TrendingDown className="shrink-0 text-green-700" />

            <div>
              <p className="text-sm font-semibold text-green-800">
                $1,560 in potential monthly savings
              </p>
              <p className="mt-1 text-xs text-green-700">
                Example only. Actual savings depend on your workload.
              </p>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};

export default Hero;
