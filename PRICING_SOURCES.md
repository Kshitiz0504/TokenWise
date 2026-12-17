# LLM Pricing Sources

## 1. Overview

TokenWise uses publicly available LLM API pricing to estimate workload expenses and identify cost optimization opportunities across six providers.

The initial catalog contains 21 selected text-generation models. All prices are normalized to USD per million tokens.

Pricing snapshot review date: December 17, 2026.

## 2. Official Pricing Sources

| Provider | Official URL | Review date |
|---|---|---|
| OpenAI | https://developers.openai.com/api/docs/pricing | 2026-12-17 |
| Anthropic | https://platform.claude.com/docs/en/about-claude/pricing | 2026-12-17 |
| Google Gemini | https://ai.google.dev/gemini-api/docs/pricing | 2026-12-17 |
| Mistral AI | https://docs.mistral.ai/inference/pricing | 2026-12-17 |
| DeepSeek | https://api-docs.deepseek.com/quick_start/pricing/ | 2026-12-17 |
| Groq | https://console.groq.com/docs/models | 2026-12-17 |

## 3. Standard Pricing

All rates are in USD per million tokens.

| Provider | Model | Input | Output | Cache read |
|---|---|---:|---:|---:|
| OpenAI | GPT-6.3 Astra | 8.00 | 40.00 | 0.40 |
| OpenAI | GPT-6.2 Sol | 2.00 | 10.00 | 0.10 |
| OpenAI | GPT-6.1 Terra | 1.00 | 5.00 | 0.05 |
| OpenAI | GPT-6 Luna | 0.10 | 0.50 | 0.01 |
| Anthropic | Claude Fable 5.2 | 8.00 | 40.00 | 0.20 |
| Anthropic | Claude Opus 5.5 | 4.00 | 20.00 | 0.20 |
| Anthropic | Claude Sonnet 5.5 | 2.00 | 10.00 | 0.10 |
| Anthropic | Claude Haiku 5.5 | 0.10 | 0.50 | 0.01 |
| Google | Gemini 4 Carbon | 4.00 | 20.00 | 0.20 |
| Google | Gemini 4 Neon | 3.00 | 15.00 | 0.15 |
| Google | Gemini 4 Hydrogen | 1.50 | 7.50 | 0.075 |
| Google | Gemini 2.5 Flash-Lite | 0.10 | 0.40 | 0.01 |
| Mistral | Mistral Large 4 | 0.70 | 2.10 | 0.07 |
| Mistral | Mistral Small 4 | 0.15 | 0.60 | N/A |
| Mistral | Ministral 3 14B | 0.20 | 0.20 | N/A |
| Mistral | Ministral 3 8B | 0.15 | 0.15 | N/A |
| Mistral | Ministral 3 3B | 0.10 | 0.10 | N/A |
| DeepSeek | DeepSeek V4 Pro | 1.32 | 3.96 | 0.044 |
| DeepSeek | DeepSeek V4.1 Flash | 0.30 | 1.20 | 0.006 |
| Groq | GPT OSS 120B | 0.33 | 0.71 | N/A |
| Groq | GPT OSS 20B | 0.17 | 0.36 | N/A |

N/A indicates that the relevant pricing has not been established from the collected sources.

## 4. Batch Processing Pricing

| Provider | Model | Batch input | Batch output | Batch cache read |
|---|---|---:|---:|---:|
| OpenAI | GPT-6.3 Astra | 4.00 | 20.00 | 0.20 |
| OpenAI | GPT-6.2 Sol | 1.00 | 5.00 | 0.05 |
| OpenAI | GPT-6.1 Terra | 0.50 | 2.50 | 0.025 |
| OpenAI | GPT-6 Luna | 0.05 | 0.25 | 0.005 |
| Anthropic | Claude Fable 5.2 | 4.00 | 20.00 | See caching rules |
| Anthropic | Claude Opus 5.5 | 2.00 | 10.00 | See caching rules |
| Anthropic | Claude Sonnet 5.5 | 1.00 | 5.00 | See caching rules |
| Anthropic | Claude Haiku 5.5 | 0.05 | 0.25 | See caching rules |
| Google | Gemini 4 Carbon | 2.00 | 10.00 | 0.10 |
| Google | Gemini 4 Neon | 1.50 | 7.50 | 0.075 |
| Google | Gemini 4 Hydrogen | 0.75 | 3.75 | 0.0375 |
| Google | Gemini 2.5 Flash-Lite | 0.05 | 0.20 | 0.01 |
| Mistral | Mistral Large 4 | 0.35 | 1.05 | 0.035 |
| Mistral | Mistral Small 4 | 0.075 | 0.30 | N/A |
| Mistral | Ministral 3 14B | 0.10 | 0.10 | N/A |
| Mistral | Ministral 3 8B | 0.075 | 0.075 | N/A |
| Mistral | Ministral 3 3B | 0.05 | 0.05 | N/A |

Batch pricing has been collected for 17 of the 21 selected models.

Groq and DeepSeek batch pricing remains unverified and will not be assumed.

## 5. Prompt Cache Write Pricing

### OpenAI

| Model | 30-minute write | 12-hour write |
|---|---:|---:|
| GPT-6.3 Astra | 10.00 | 20.00 |
| GPT-6.2 Sol | 2.50 | 5.00 |
| GPT-6.1 Terra | 1.25 | 2.50 |
| GPT-6 Luna | 0.125 | 0.25 |

### OpenAI Batch Cache Writes

| Model | 30-minute write | 12-hour write |
|---|---:|---:|
| GPT-6.3 Astra | 5.00 | 10.00 |
| GPT-6.2 Sol | 1.25 | 2.50 |
| GPT-6.1 Terra | 0.625 | 1.25 |
| GPT-6 Luna | 0.0625 | 0.125 |

### Anthropic

| Model | 5-minute write | 1-hour write |
|---|---:|---:|
| Claude Fable 5.2 | 10.00 | 16.00 |
| Claude Opus 5.5 | 5.00 | 8.00 |
| Claude Sonnet 5.5 | 2.50 | 4.00 |
| Claude Haiku 5.5 | 0.125 | 0.20 |

## 6. DeepSeek Off-Peak Pricing

| Model | Input | Output | Cache read |
|---|---:|---:|---:|
| DeepSeek V4 Pro | 0.66 | 1.98 | 0.022 |
| DeepSeek V4.1 Flash | 0.15 | 0.60 | 0.003 |

Peak pricing is used as the conservative baseline when request timing is unknown.

Off-peak pricing is not classified as batch processing.

## 7. Context-Dependent Pricing

### OpenAI

The collected standard and batch pricing tables correspond to short-context pricing.

For models with separate long-context rates, requests exceeding 272,000 input tokens require additional pricing rules. Unverified long-context rates must not be extrapolated from short-context rates.

### Anthropic

Claude Haiku 5.5 has different pricing above 100,000 input tokens.

| Pricing field | Above 100K input tokens |
|---|---:|
| Standard input | 0.50 |
| Standard output | 2.50 |
| Cache read | 0.05 |
| 5-minute cache write | 0.625 |
| 1-hour cache write | 1.00 |
| Batch input | 0.25 |
| Batch output | 1.25 |

## 8. Provider-Specific Considerations

### OpenAI

- Standard global short-context pricing is used.
- Cache write costs depend on the selected retention period.
- Batch and Flex processing eligibility may differ between models.

### Anthropic

- Batch input and output pricing is 50% below standard rates for the selected models.
- Prompt caching and batch processing may be combined under supported provider conditions.
- Cache writes and cache reads are accounted for separately.

### Google Gemini

- Only paid-tier text-token pricing is considered.
- Output pricing includes thinking tokens.
- Gemini 4 models support implicit caching.
- Gemini 2.5 Flash-Lite has explicit cache storage pricing of 1 USD per million tokens per hour.
- Batch cached-input rates are stored independently.

### Mistral AI

- Global inference pricing is used.
- Regional inference premiums are excluded.
- Mistral Large 4 has published standard and batch cached-input rates.

### DeepSeek

- Peak pricing is used as the baseline.
- Off-peak pricing is documented separately.
- Only two active model offerings were identified in the collected pricing documentation.

### Groq

- Groq is included as the hosted open-weight model provider.
- Production models with published numerical prices are selected.
- Preview models and models requiring enterprise quotations are excluded from automatic recommendations.

## 9. Collected Pricing Evidence

| Snapshot | Relevant information |
|---|---|
| openai_pricing.pdf | Standard pricing and caching |
| OpenAI_BAtch.pdf | Batch pricing and batch caching |
| Claude_pricing.pdf | Standard, cache and batch pricing |
| Gemini_Pricing.pdf | Standard pricing and caching |
| GeminiBatch.pdf | Batch pricing |
| Mistri_Pricing.pdf | Standard pricing |
| MistriBatch.pdf | Batch pricing |
| Deepseek_pricing.pdf | Peak and off-peak pricing |
| Groq_Pricing.pdf | Production model pricing |

## 10. General Assumptions

- Prices are expressed in USD per million tokens.
- Free-tier allowances and promotional credits are excluded.
- Input and output token costs are calculated separately.
- User-provided token counts represent estimated average usage.
- Model substitutions initially assume equivalent token volumes.
- Unsupported or unverified prices are represented as null, never zero.
- Batch processing is considered only for eligible asynchronous workloads.
- Cache savings must account for cache misses, writes and applicable storage charges.
- Discounts are combined only where compatibility is established.
- Taxes, infrastructure costs and additional tool charges are excluded.
- Task-specific quality classifications are maintained separately in MODEL_TIERS.md.

## 11. Limitations

TokenWise provides estimated API costs rather than guaranteed billing amounts.

The pricing catalog is based on provider documentation snapshots reviewed on December 17, 2026, rather than a continuously synchronized pricing API.

Exact model identifiers, context limits, minimum cacheable token thresholds, batch completion windows and model eligibility require additional verification before the corresponding optimization rules are enabled.

Unverified pricing configurations must not produce unsupported savings estimates.