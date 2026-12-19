## Day 1 — 2026-12-16

**Hours worked:** [5hrs]

**Shipped today:** Initialized the MERN application with TypeScript, configured React using Vite and Tailwind CSS, established an Express backend, connected MongoDB Atlas, and implemented a responsive landing page using reusable components. Configured application routing, created a public GitHub repository, and pushed incremental development changes. Successfully completed frontend linting and production build verification.

**Learned:** Explored TypeScript module resolution in Node.js, Tailwind CSS v4 integration, MongoDB Atlas connection configuration, environment variable management, Git file exclusion, and modular frontend architecture.

**Stuck on:** Encountered a TypeScript syntax error during backend initialization and MongoDB connection string parsing and DNS resolution errors. Resolved these by correcting the server code and configuring the actual Atlas cluster hostname. Also encountered a Lucide React icon import error, which was resolved by replacing the unavailable icon.

**Tomorrow:** Research official LLM pricing across six providers, create a structured model pricing catalog, implement the multi-workload configuration form with validation and local storage persistence, and begin developing the deterministic cost calculation engine.



## Day 2 — 2026-12-17

**Hours worked:** [7 hrs]
**Shipped today:** Researched official LLM pricing across six providers and created a structured pricing catalog containing 21 models. Implemented model catalog APIs, a multi-workload configuration form, LocalStorage persistence, frontend and backend validation, context-aware pricing resolution, and a deterministic baseline cost calculation engine. Added 13 automated tests and integrated the backend calculation API with an interactive frontend dashboard displaying monthly and annual expenditure, token consumption, and individual workload costs.

**Learned:** Developed a better understanding of LLM token pricing, context-dependent pricing, structured TypeScript interfaces, Zod validation, deterministic cost calculations, custom React hooks, request cancellation, and automated testing using Vitest.

**Stuck on:** Encountered duplicate test discovery because Vitest attempted to execute compiled JavaScript test files inside the dist directory. Resolved the issue by configuring Vitest to execute only source TypeScript tests. Also handled differences in provider pricing structures and missing or unsupported pricing information.

**Tomorrow:** Research task-specific model quality tiers, implement model eligibility and downgrade recommendations, develop caching, batching, routing and committed capacity calculations, prevent double-counting of savings, and begin AI-powered natural language workload intake.

## Day 3 — 2026-12-18

**Hours worked:** [6hrs]

**Shipped today:** Implemented the model quality eligibility engine, model compatibility filtering, deterministic cost comparison, and top-three alternative model ranking. Integrated the recommendation engine with the existing baseline calculator and context-aware pricing resolver. Added safe handling for unsupported alternative pricing and implemented 40 additional automated tests, bringing the total to 53 tests across five test suites.

**Learned:** Improved my understanding of dependency injection, modular software architecture, task-specific model quality assessment, deterministic recommendation systems, defensive programming, and the distinction between unit and integration testing.

**Stuck on:** Had limited development time due to academic examinations. Task-specific model quality classifications also require supporting evidence, so I implemented and tested the recommendation infrastructure without introducing unverified quality assumptions.

**Tomorrow:** Complete evidence-backed model quality classifications, implement prompt caching, batch processing, intelligent routing and committed capacity calculations. Develop the combined savings engine with protection against double counting, expose the optimization API, and begin AI-powered natural language workload intake and results dashboard integration.


## Day 4 — 2026-12-19

**Hours worked:** [9 hrs]

**Shipped today:**
- Implemented task-specific quality profiles for the model catalog and integrated them into the recommendation engine.
- Developed independent optimization modules for prompt caching, batch processing, intelligent model routing, and hypothetical committed-capacity discounts.
- Built a combined optimization engine that evaluates alternative strategies and prevents double-counting of savings.
- Implemented the optimization API with Zod-based request validation and structured error handling.
- Integrated the optimization API with the React frontend.
- Developed a comprehensive results dashboard featuring monthly and annual savings, cost comparison charts, savings breakdowns, model recommendations, request allocation, and optimization assumptions.
- Expanded automated test coverage from 53 to 156 tests across 11 test suites.
- Successfully completed backend and frontend compilation, frontend linting, production builds, and manual integration testing.

**Learned:** Cost optimization requires more than comparing model prices. Quality requirements, context limits, cache eligibility, batch processing constraints, and discount compatibility must be considered together. Independently calculated savings cannot simply be added because multiple optimization techniques may affect the same requests.

**Stuck on:** Encountered TypeScript import errors, mismatched component filenames, missing component implementations, and an unused loading property during frontend integration. Resolved the compilation issues and verified the application through terminal checks. Some provider-specific caching and batch metadata remains unverified. The frontend production build also reported a large JavaScript bundle warning.

**Tomorrow:** Implement AI-powered natural-language workload intake with structured output validation, report persistence, email capture, shareable reports, and API security controls. Continue verifying provider metadata and prepare the application for deployment.