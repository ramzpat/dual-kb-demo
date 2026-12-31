---
title: L0 / L1 / L2 Progressive Context Pattern
abstract: How tiered Markdown summaries reduce AI agent token usage by 80% without a vector database.
tags: [architecture, openviking]
audience: [ai-engineer, architect]
---

Inspired by OpenViking's tiered context model, every document in this knowledge base is exposed at three progressive levels of detail.

## The Three Tiers

| Tier | File Pattern | Purpose | Typical Size |
| :--- | :--- | :--- | :--- |
| **L0** | `/llms.txt` | Global index + 1-line abstracts | ~1–3 KB |
| **L1** | `/<domain>/overview.md` | Domain summary + doc abstracts | ~2–5 KB |
| **L2** | `/<domain>/<slug>.md` | Full raw Markdown content | Full doc |

## Multi-Facet Entrypoints

In addition to domain hierarchy, build-time scripts generate cross-cutting Markdown indexes:

- `/by-topic/<tag>.md` — Groups documents across domains by topic tag.
- `/by-audience/<role>.md` — Groups documents tailored to a specific role (e.g., `ai-engineer`, `devops`).

Agents only fetch the L2 `.md` files that match their task, avoiding context-window bloat.
