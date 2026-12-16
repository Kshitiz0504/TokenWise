import {
  Layers,
  Database,
  Zap,
  GitBranch,
  Sparkles,
  BarChart3,
} from "lucide-react";

const features = [
  {
    icon: Layers,
    title: "Model comparison",
    description:
      "Compare model costs across providers based on your task and quality requirements.",
  },
  {
    icon: Database,
    title: "Prompt caching",
    description:
      "Estimate savings from repeated prompt prefixes using supported caching prices.",
  },
  {
    icon: Zap,
    title: "Batch processing",
    description:
      "Identify workloads that can tolerate delayed responses and benefit from batch pricing.",
  },
  {
    icon: GitBranch,
    title: "Intelligent routing",
    description:
      "Evaluate whether simpler requests could be handled by more affordable models.",
  },
  {
    icon: Sparkles,
    title: "AI-powered intake",
    description:
      "Describe your workload naturally instead of filling every field manually.",
  },
  {
    icon: BarChart3,
    title: "Transparent analytics",
    description:
      "Understand estimated costs, savings and the assumptions behind each recommendation.",
  },
];

const Features = () => {
  return (
    <section
      id="features"
      className="scroll-mt-24 bg-slate-50 py-24"
    >
      <div className="mx-auto max-w-7xl px-6">

        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-teal-700">
            Optimization strategies
          </p>

          <h2 className="mt-3 text-4xl font-bold tracking-tight">
            More than a simple cost calculator
          </h2>

          <p className="mt-4 text-slate-600">
            Explore multiple ways to make your AI infrastructure
            more cost-efficient.
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <article
              key={feature.title}
              className="rounded-2xl border border-slate-200 bg-white p-7 transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="inline-flex rounded-xl bg-teal-50 p-3 text-teal-700">
                <feature.icon size={24} />
              </div>

              <h3 className="mt-5 text-lg font-bold">
                {feature.title}
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                {feature.description}
              </p>
            </article>
          ))}
        </div>

      </div>
    </section>
  );
};

export default Features;