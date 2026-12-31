---
title: Zero-DB RAG with Sharded Search & Tiered Markdown
abstract: Why static Pagefind WASM search and L0/L1/L2 Markdown files outperform vector databases for <10k docs.
tags: [architecture, search]
audience: [architect, developer]
---

Traditional RAG pipelines require embedding models, a vector database, chunking heuristics, and an always-on API server. For documentation sets under ~10,000 pages, static architecture eliminates operational overhead while improving precision.

## Human Search: Pagefind Sharded WASM

Astro Starlight compiles Markdown into static HTML and runs **Pagefind** at build time:

- Splits the inverted index into small `.pf_index` / `.pf_fragment` chunks.
- Loads only the shards needed for the user's query prefix in the browser via WebAssembly.
- Supports `data-pagefind-filter` attributes for instant facet filtering by `tag` and `audience`.

## AI Agent Retrieval: Static L0 / L1 / L2

Instead of vector similarity, AI agents navigate a deterministic Markdown tree:

1. **L0 (`/llms.txt`)** — Global directory with one-line abstracts.
2. **L1 (`/<domain>/overview.md`)** — Domain-scoped summaries.
3. **L2 (`/<domain>/<slug>.md`)** — Clean, raw Markdown documents with zero HTML boilerplate.
