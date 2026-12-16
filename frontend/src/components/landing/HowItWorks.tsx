import {
  ClipboardList,
  Calculator,
  ChartNoAxesCombined,
} from "lucide-react";

const steps = [
  {
    number: "01",
    icon: ClipboardList,
    title: "Describe your workload",
    description:
      "Enter your current models, monthly requests and token usage manually or describe them in plain English.",
  },
  {
    number: "02",
    icon: Calculator,
    title: "Analyze your spending",
    description:
      "Our cost engine compares model pricing and evaluates optimization opportunities for your workload.",
  },
  {
    number: "03",
    icon: ChartNoAxesCombined,
    title: "Discover potential savings",
    description:
      "Receive a detailed breakdown of recommended models, estimated savings and optimization strategies.",
  },
];

const HowItWorks = () => {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-24 bg-white py-24"
    >
      <div className="mx-auto max-w-7xl px-6">

        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-teal-700">
            Simple process
          </p>

          <h2 className="mt-3 text-4xl font-bold tracking-tight">
            Three steps to smarter AI spending
          </h2>

          <p className="mt-4 text-slate-600">
            Understand your costs without complex spreadsheets.
          </p>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {steps.map((step) => (
            <article
              key={step.number}
              className="rounded-2xl border border-slate-200 p-8 transition hover:border-teal-300"
            >
              <div className="flex items-center justify-between">
                <div className="rounded-xl bg-teal-50 p-3 text-teal-700">
                  <step.icon size={26} />
                </div>

                <span className="text-3xl font-bold text-slate-300">
                  {step.number}
                </span>
              </div>

              <h3 className="mt-6 text-xl font-bold">
                {step.title}
              </h3>

              <p className="mt-3 leading-relaxed text-slate-600">
                {step.description}
              </p>
            </article>
          ))}
        </div>

      </div>
    </section>
  );
};

export default HowItWorks;