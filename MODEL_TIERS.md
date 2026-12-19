
# Model Quality Tiers

## Overview

TokenWise uses task-specific quality tiers to identify
cost-effective alternatives while respecting user-defined
quality requirements.

Model recommendations are deterministic and do not rely
on an LLM to select alternative models.

## Quality Tiers

| Tier | Description |
|---|---|
| Frontier | High-capability models for demanding tasks |
| Mid | Balanced capability, performance and cost |
| Small | Lightweight models for simpler tasks |

## Supported Task Types

- Chat and conversational assistance
- Classification and extraction
- Summarization
- Code generation
- Retrieval-augmented generation (RAG)
- Agentic and multi-step workflows

## Quality Requirements

| Requirement | Eligible task-specific tiers |
|---|---|
| Must stay frontier | Frontier |
| Good enough | Frontier, Mid |
| Cheapest that works | Frontier, Mid, Small |

## Recommendation Constraints

A candidate model must satisfy:

- Task-specific quality requirements
- Context window requirements
- Maximum output token requirements
- Availability of verified pricing
- Applicable context-dependent pricing rules

Models without sufficient task-specific evidence will
not be automatically recommended.

## Evidence Methodology

Task-specific tier assignments will be supported by
official model documentation, published benchmarks,
technical reports and documented engineering judgment.

Pricing alone will not be treated as evidence of quality.

## Limitations

Quality tiers are estimates rather than guarantees of
performance on an individual customer's workload.

Users should evaluate recommended models on representative
production inputs before switching.

## Implementation Status

The pricing catalog currently contains general model tiers.

Task-specific tier assignments and their supporting
evidence will be completed before enabling model
recommendations.


## Recommendation Eligibility Implementation

The recommendation engine applies the following
constraints before ranking alternative models:

1. Task-specific quality eligibility.
2. Combined input and output context requirements.
3. Maximum output token requirements.
4. Availability of applicable pricing.
5. Positive estimated cost savings.

Models with missing task-specific tiers or unknown
token limits are excluded from automatic recommendations.

## Recommendation Ranking

Compatible alternatives are evaluated using the
existing deterministic baseline cost calculator.

The engine calculates monthly savings, annual savings
and percentage savings for each alternative.

Only alternatives offering positive estimated savings
are retained.

Recommendations are ranked by monthly savings, with
model identifiers used for deterministic tie-breaking.

A maximum of three alternatives is returned.

## Engineering Decisions

- Missing quality evidence is handled conservatively.
- Unknown model limits prevent automatic recommendations.
- Unsupported alternative pricing is skipped safely.
- Unexpected programming errors are not suppressed.
- Pricing calculations are reused instead of duplicated.
- Quality and pricing calculations remain deterministic.

## Current Limitations

The recommendation infrastructure is implemented
and tested using synthetic model quality fixtures.

Task-specific classifications for actual catalog models
still require supporting evidence.

Quality tiers do not guarantee equivalent performance
on individual production workloads.

Provider-specific context definitions must be verified.

Recommendations should be evaluated on representative
inputs before switching production models.


## Task-Specific Quality Profiles

Updated: 2026-12-19

The recommendation engine uses task-specific quality profiles instead of relying exclusively on a model's general market positioning.

The supported task categories are:

- Chat
- Classification and extraction
- Summarization
- Code generation
- Retrieval-augmented generation
- Agentic and multi-step workflows

### Quality Eligibility

| User Requirement | Eligible Quality Tiers |
|---|---|
| Must stay frontier | Frontier |
| Good enough is fine | Frontier, Mid |
| Cheapest that works | Frontier, Mid, Small |

### Compatibility Constraints

A candidate model must satisfy the configured task-quality requirement, context-window requirement, maximum output-token requirement, and applicable pricing constraints.

Models with missing task-quality information or unknown token limits are conservatively excluded from automatic recommendations.

### Evidence and Limitations

Quality profiles include source URLs, evidence descriptions, review dates, and documented limitations.

Some task-specific classifications are provisional engineering judgments rather than independently validated benchmark conclusions. These classifications should not be interpreted as guarantees of equivalent model performance.

Representative workload evaluation is recommended before migrating production traffic.

Provider-specific caching requirements, batch completion windows, and certain model limits require additional verification before all optimization techniques can be enabled reliably.