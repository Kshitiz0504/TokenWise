
# Testing Documentation

## Overview

TokenWise uses Vitest for automated testing of its
deterministic cost calculation engine and pricing logic.

Tests are designed to verify mathematical correctness,
pricing resolution and safe handling of unsupported inputs.

## Testing Framework

- Vitest
- TypeScript
- Postman for manual API verification
- ESLint for frontend static analysis

## Running Automated Tests

From the project root:

    cd Backend
    npm install
    npm test

## Backend Verification

    npm run typecheck
    npm run build

## Frontend Verification

    cd frontend
    npm install
    npm run lint
    npm run build

## Automated Test Coverage

File: Backend/src/tests/baselineCalculator.test.ts

| ID | Test coverage |
|---|---|
| T01 | Standard baseline cost calculation |
| T02 | Multiple workload cost aggregation |
| T03 | Zero output token handling |
| T04 | Baseline calculation without optimization discounts |
| T05 | Numerical precision |
| T06 | Standard pricing resolution |
| T07 | Verified long-context pricing |
| T08 | Context pricing threshold handling |
| T09 | Unknown model rejection |
| T10 | Unverified context pricing rejection |
| T11 | Context window limit enforcement |
| T12 | Maximum output token limit enforcement |
| T13 | Alternative model pricing calculation |

## Manual API Testing

Endpoint: POST /api/optimize/baseline

Scenarios:

- Valid single workload
- Multiple workloads
- Invalid monthly request count
- Unknown model identifier
- Unsupported long-context pricing
- Empty workload array

## Frontend Testing

- Model catalog loading
- API error handling and recovery
- Multiple workload configuration
- Workload validation
- LocalStorage persistence
- Dynamic cost calculations
- Results dashboard rendering
- Clear results functionality
- Responsive layout
- Official pricing source links

## Test Configuration

Vitest is configured to discover TypeScript tests
inside the src directory and exclude compiled files
inside dist.

This prevents duplicate test discovery after
TypeScript compilation.

## Current Status

- Baseline engine: 13 automated tests passing
- Backend type checking: Passed
- Backend compilation: Passed
- Frontend linting: Passed
- Frontend compilation: Passed

## Planned Test Coverage

- Task-specific model eligibility
- Model downgrade savings
- Prompt caching calculations
- Batch processing calculations
- Intelligent routing calculations
- Committed capacity calculations
- Prevention of double-counted savings
- LLM structured output validation
- Invalid LLM response handling
- Automated API integration tests



## Day 3 — Recommendation Engine Testing

### Model Quality Eligibility

File: Backend/src/tests/modelEligibility.test.ts

Total tests: 10

Coverage:

- Frontier quality requirements
- Mid-tier quality requirements
- Small-model eligibility
- Task-specific tier retrieval
- Missing task-specific tier handling
- Task-specific versus general model tiers
- Quality-based model filtering

### Model Compatibility

File: Backend/src/tests/modelCompatibility.test.ts

Total tests: 10

Coverage:

- Compatible model acceptance
- Insufficient task quality
- Context window validation
- Maximum output token validation
- Unknown context and output limits
- Exact token limit boundaries
- Multiple incompatibility reasons
- Current model exclusion
- Empty compatible model results

### Model Cost Comparison

File: Backend/src/tests/modelComparison.test.ts

Total tests: 12

Coverage:

- Monthly savings calculation
- Annual savings calculation
- Savings percentage calculation
- Ranking by potential savings
- Top three recommendation limit
- Expensive and equally priced model exclusion
- Insufficient quality rejection
- Invalid cost handling
- Zero-cost baseline handling
- Invalid baseline rejection
- Workload immutability

### Recommendation Engine Integration

File: Backend/src/tests/recommendationEngine.test.ts

Total tests: 8

Coverage:

- Integration with actual baseline pricing
- Empty alternative model handling
- Current model exclusion
- Unresolved alternative pricing handling
- Invalid current model rejection
- Multiple workload processing
- Empty workload handling
- Unexpected error propagation

## Updated Test Summary

| Test Suite | Tests |
|---|---:|
| Baseline Calculator | 13 |
| Model Eligibility | 10 |
| Model Compatibility | 10 |
| Model Comparison | 12 |
| Recommendation Engine | 8 |
| Total | 53 |

Backend type checking and compilation also passed.

## Remaining Mandatory Test Coverage

- Prompt caching savings
- Batch processing savings
- Intelligent routing savings
- Committed capacity savings
- Prevention of double-counted savings
- Successful recommendations between real catalog models
- AI structured output validation
- Invalid AI response handling


## Day 4 — Optimization Engine and Integration Testing

### Automated Test Summary

| Test Suite | Tests |
|---|---:|
| Baseline Calculator | 13 |
| Model Eligibility | 10 |
| Model Compatibility | 10 |
| Model Comparison | 12 |
| Recommendation Engine | 8 |
| Catalog Recommendation | 11 |
| Cache Optimizer | 16 |
| Batch Optimizer | 18 |
| Routing Optimizer | 20 |
| Commitment Optimizer | 12 |
| Optimization Engine | 26 |
| **Total** | **156** |

### Test Coverage

- Task-specific model quality eligibility.
- Model context-window and output-token compatibility.
- Alternative model cost calculations.
- Implicit and explicit cache pricing.
- Cache eligibility and estimated cache-hit rates.
- Batch request allocation and completion-window constraints.
- Partial workload routing.
- Hypothetical committed-capacity discounts.
- Combined optimization strategy evaluation.
- Prevention of duplicate savings.
- Request allocation conservation.
- Savings breakdown reconciliation.
- Monthly and annual cost calculations.
- Multi-workload aggregation.
- Savings-based call-to-action selection.

### Prevention of Double Counting

The combined optimization engine separates standard and batch requests before calculating caching savings. Caching is applied only to the non-batch request group.

Committed-capacity discounts are evaluated as an independent strategy rather than automatically stacked with caching and batch discounts.

Automated tests verify that the sum of the individual savings components matches the difference between the original and optimized monthly costs.

### Execution Results

Verified on: 2026-12-19

- Test files: 11 passed
- Tests: 156 passed
- Execution time: 6.62 seconds
- Backend TypeScript check: Passed
- Backend production build: Passed
- Frontend TypeScript check: Passed
- Frontend ESLint: Passed
- Frontend production build: Passed

### Remaining Testing

- AI-generated workload schema validation.
- Report persistence and retrieval.
- Email capture and delivery.
- Public report privacy.
- API rate limiting.
- Daily AI spending limits.
- Deployment and Lighthouse performance.

Provider-specific cache and batch eligibility metadata still requires verification. Passing calculation tests does not independently establish the accuracy of external pricing or model-quality assumptions.