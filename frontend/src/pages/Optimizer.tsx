import { Calculator, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "../components/layout/Navbar";

const Optimizer = () => {
  return (
    <>
      <Navbar />

      <main className="min-h-[80vh] bg-slate-50 px-6 py-16">
        <div className="mx-auto max-w-5xl">

          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600"
          >
            <ArrowLeft size={16} />
            Back to home
          </Link>

          <div className="mt-8">
            <div className="inline-flex rounded-xl bg-teal-100 p-3 text-teal-700">
              <Calculator size={28} />
            </div>

            <h1 className="mt-5 text-4xl font-bold">
              LLM Cost Optimizer
            </h1>

            <p className="mt-3 text-slate-600">
              Configure your workloads and discover potential savings.
            </p>
          </div>

          <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <h2 className="text-xl font-semibold">
              Workload configuration
            </h2>

            <p className="mt-3 text-slate-500">
              The workload configuration form is currently under development.
            </p>
          </div>

        </div>
      </main>
    </>
  );
};

export default Optimizer;