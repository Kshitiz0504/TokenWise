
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
