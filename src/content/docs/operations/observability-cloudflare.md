---
title: Observability with Cloudflare Proxy & Pagefind Hooks
abstract: How to log AI agent HTTP fetches via Cloudflare Proxy and capture human search metrics via Pagefind JS.
tags: [observability, cloudflare]
audience: [devops, product]
---

Static hosting on `*.github.io` does not expose raw HTTP server logs. To measure how both humans and AI agents use your knowledge base, add two lightweight observability hooks.

## 1. AI Agent HTTP Logs (Cloudflare Proxy)

Attach a custom domain in front of GitHub Pages with **Cloudflare Proxy (orange cloud)** enabled:

- Use a **Cloudflare Worker** or **Logpush** rule to inspect requests matching `/llms.txt`, `*/overview.md`, `/by-*/`, and `*.md`.
- Record `request.url`, `cf-ipcountry`, status code, and `User-Agent` (e.g., `Google-Extended`, `ClaudeBot`, `GPTBot`, `curl`).

## 2. Human Search Stats (Pagefind JS Hook)

Pagefind runs client-side in the browser. Hook into Starlight's search input or Pagefind's `processResult` callback to emit anonymized beacons:

- Track search query terms and **zero-result** queries.
- Send lightweight `navigator.sendBeacon()` events to Cloudflare Web Analytics, Plausible, or Umami to identify missing documentation.
