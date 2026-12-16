const Providers = () => {
  const providers = [
    "OpenAI",
    "Anthropic",
    "Google Gemini",
    "Mistral AI",
    "DeepSeek",
    "Groq",
  ];

  return (
    <section className="border-y border-slate-200 bg-white py-12">
      <div className="mx-auto max-w-7xl px-6">

        <p className="text-center text-sm font-medium text-slate-500">
          Our planned model coverage spans leading AI providers
        </p>

        <div className="mt-8 grid grid-cols-2 items-center gap-8 text-center md:grid-cols-3 lg:grid-cols-6">
          {providers.map((provider) => (
            <span
              key={provider}
              className="text-lg font-bold tracking-tight text-slate-500"
            >
              {provider}
            </span>
          ))}
        </div>

      </div>
    </section>
  );
};

export default Providers;