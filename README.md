# TokenWise

TokenWise is an LLM cost optimization platform designed to help developers and businesses analyze their AI API expenses. It aims to identify cost-saving opportunities through model selection, prompt caching, batch processing, and intelligent model routing.

## Project Status

Under active development as part of a web development internship selection assignment.

## Implemented Features

- Responsive landing page
- Modular React component architecture
- Client-side application routing
- Express REST API foundation
- MongoDB Atlas connectivity
- Environment-based configuration

## Planned Features

- Multi-workload configuration
- AI-powered natural language intake
- Cross-provider LLM pricing comparison
- Deterministic cost optimization engine
- Interactive savings dashboard
- Shareable optimization reports
- Email-based report delivery

## Technology Stack

- **Frontend:** React.js, TypeScript, Vite, Tailwind CSS
- **Backend:** Node.js, Express.js, TypeScript
- **Database:** MongoDB Atlas, Mongoose
- **Libraries:** Axios, React Router DOM, Lucide React, Recharts, Zod
- **Version Control:** Git and GitHub

## Local Installation

Clone the repository:

```bash
git clone https://github.com/Kshitiz0504/TokenWise.git
cd TokenWise
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### Backend Setup

Open a separate terminal from the project root.

```bash
cd Backend
npm install
```

Create a `.env` file using `.env.example` as a reference and configure the MongoDB connection string.

```bash
npm run dev
```

## Development URLs

- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- Health endpoint: http://localhost:5000/api/health

## Development Progress

Day 1: Established the MERN architecture, configured database connectivity, implemented the landing page and application routing, and successfully verified frontend linting and production builds.

## Development Progress

| Milestone | Status |
|---|---|
| Project setup and responsive landing page | Completed |
| Multi-provider model pricing catalog | Implemented |
| Multi-workload manual intake | Completed |
| Local workload persistence | Completed |
| Baseline cost calculation | Completed |
| Task-specific model recommendations | Implemented |
| Caching optimization | Implemented |
| Batch processing optimization | Implemented |
| Intelligent model routing | Implemented |
| Committed-capacity estimation | Implemented |
| Combined optimization engine | Completed |
| Interactive results dashboard | Completed |
| Automated testing — 156 tests | Passed |
| Provider metadata verification | In progress |
| AI-powered workload intake | Pending |
| Report persistence | Pending |
| Email report delivery | Pending |
| Public shareable reports | Pending |
| API security and AI budget controls | Pending |
| CI/CD and production deployment | Pending |

### Optimization Strategy

TokenWise evaluates model replacement, caching, batch processing, workload routing, and hypothetical committed-capacity discounts.

The engine compares compatible strategies and selects the lowest estimated cost while respecting configured quality and token requirements.

Savings are calculated deterministically, with safeguards against double-counting overlapping optimization techniques.

All estimates are subject to pricing accuracy, provider eligibility constraints, and real-world workload performance.


## Current Implementation Status

### Completed

- Responsive landing page
- MERN architecture with TypeScript
- MongoDB Atlas integration
- Pricing catalog containing 21 models across six providers
- Official pricing source documentation
- Model catalog REST API
- Multi-workload configuration form
- LocalStorage persistence
- Frontend and backend input validation
- Context-aware pricing resolution
- Deterministic baseline cost calculation
- Interactive cost analysis dashboard
- Input and output token cost visualization
- Individual workload cost breakdown
- 13 automated baseline engine tests

### Under Development

- Task-specific model recommendations
- Prompt caching optimization
- Batch processing optimization
- Intelligent model routing
- Committed capacity estimates
- AI-powered natural language intake
- Combined savings engine
- Shareable optimization reports
- Email report delivery
- Production deployment

## Available API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/health | Backend health check |
| GET | /api/models | Retrieve model catalog |
| POST | /api/optimize/baseline | Calculate baseline expenditure |

## Pricing Transparency

All cost estimates are calculated using documented
provider pricing.

The calculation engine is deterministic, and published
pricing sources are maintained in PRICING_SOURCES.md.


## Author

Kshitiz Shukla