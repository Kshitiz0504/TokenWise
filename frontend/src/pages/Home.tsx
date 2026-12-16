import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import Hero from "../components/landing/Hero";
import Providers from "../components/landing/Providers";
import HowItWorks from "../components/landing/HowItWorks";
import Features from "../components/landing/Features";
import FAQ from "../components/landing/FAQ";

const Home = () => {
  return (
    <>
      <Navbar />

      <main>
        <Hero />
        <Providers />
        <HowItWorks />
        <Features />
        <FAQ />

        <section className="bg-teal-800 px-6 py-20 text-center text-white">
          <h2 className="text-4xl font-bold tracking-tight">
            Ready to optimize your AI spending?
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-teal-100">
            Discover potential savings and make more informed
            decisions about your LLM infrastructure.
          </p>

          <Link
            to="/optimizer"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-4 font-semibold text-teal-800 transition hover:bg-teal-50"
          >
            Start free analysis
            <ArrowRight size={18} />
          </Link>
        </section>
      </main>

      <Footer />
    </>
  );
};

export default Home;