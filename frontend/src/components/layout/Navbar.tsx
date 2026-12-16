
import { useState } from "react";
import { Layers3, ArrowRight, Menu, X } from "lucide-react";
import { Link } from "react-router-dom";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);

  const links = [
    { label: "How it works", href: "/#how-it-works" },
    { label: "Features", href: "/#features" },
    { label: "FAQ", href: "/#faq" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur-lg">
      <nav className="mx-auto flex h-18 max-w-7xl items-center justify-between px-6">

        <Link to="/" className="flex items-center gap-2">
          <div className="rounded-xl bg-teal-600 p-2 text-white">
            <Layers3 size={22} />
          </div>

          <span className="text-xl font-bold tracking-tight">
            Token<span className="text-teal-600">Wise</span>
          </span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-sm font-medium text-slate-600 transition hover:text-teal-600"
            >
              {link.label}
            </a>
          ))}
        </div>

        <Link
          to="/optimizer"
          className="hidden items-center gap-2 rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 md:flex"
        >
          Get started
          <ArrowRight size={16} />
        </Link>

        <button
          className="rounded-lg p-2 md:hidden"
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X /> : <Menu />}
        </button>

      </nav>

      {isOpen && (
        <div className="space-y-4 border-t border-slate-200 px-6 py-5 md:hidden">
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={() => setIsOpen(false)}
              className="block text-sm font-medium text-slate-600"
            >
              {link.label}
            </a>
          ))}

          <Link
            to="/optimizer"
            onClick={() => setIsOpen(false)}
            className="block rounded-lg bg-slate-900 px-5 py-3 text-center text-white"
          >
            Get started
          </Link>
        </div>
      )}
    </header>
  );
};

export default Navbar;
