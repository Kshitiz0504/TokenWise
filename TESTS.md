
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
