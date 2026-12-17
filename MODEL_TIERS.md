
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
