import { ChevronDown } from "lucide-react";

const faqs = [
  {
    question: "Is TokenWise free to use?",
    answer:
      "Yes. The cost analysis is designed to be free, without requiring an account or payment.",
  },
  {
    question: "How accurate are the savings estimates?",
    answer:
      "Estimates depend on your workload information, published provider pricing and documented optimization assumptions. Actual costs may vary.",
  },
  {
    question: "Does TokenWise store my API keys?",
    answer:
      "No. TokenWise does not require your LLM provider API keys to calculate potential savings.",
  },
  {
    question: "What information will TokenWise store?",
    answer:
      "The planned report feature stores workload configurations and calculated results. Contact information submitted voluntarily will be stored separately from public reports.",
  },
  {
    question: "Will switching models affect response quality?",
    answer:
      "It may. Recommendations consider task-specific quality requirements, but you should evaluate suggested models on your own workloads before switching.",
  },
];

const FAQ = () => {
  return (
    <section id="faq" className="scroll-mt-24 bg-white py-24">
      <div className="mx-auto max-w-3xl px-6">

        <h2 className="text-center text-4xl font-bold tracking-tight">
          Frequently asked questions
        </h2>

        <p className="mt-4 text-center text-slate-600">
          Everything you need to know about TokenWise.
        </p>

        <div className="mt-12 space-y-4">
          {faqs.map((faq) => (
            <details
              key={faq.question}
              className="group rounded-xl border border-slate-200 p-5"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                {faq.question}

                <ChevronDown
                  size={20}
                  className="shrink-0 text-slate-500 transition group-open:rotate-180"
                />
              </summary>

              <p className="mt-4 text-sm leading-relaxed text-slate-600">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>

      </div>
    </section>
  );
};

export default FAQ;