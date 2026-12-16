import { Layers3, Code2 } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="border-t border-slate-800 bg-slate-950 py-12 text-white">
      <div className="mx-auto max-w-7xl px-6">

        <div className="flex flex-col justify-between gap-8 md:flex-row">
          <div>
            <Link to="/" className="flex items-center gap-2">
              <Layers3 className="text-teal-400" size={25} />

              <span className="text-xl font-bold">
                Token<span className="text-teal-400">Wise</span>
              </span>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              Helping developers and businesses understand
              and optimize their LLM API spending.
            </p>
          </div>

          <div className="flex flex-wrap items-start gap-6 text-sm text-slate-300">
            <a href="/#how-it-works">How it works</a>
            <a href="/#features">Features</a>
            <a href="/#faq">FAQ</a>

            <a
              href="https://github.com/Kshitiz0504/TokenWise"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2"
            >
              <Code2 size={18} />
              GitHub
            </a>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-800 pt-6 text-sm text-slate-400">
          © {new Date().getFullYear()} TokenWise.
          Built for smarter AI spending.
        </div>

      </div>
    </footer>
  );
};

export default Footer;