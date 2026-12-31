---
title: Deploying Dual KB to GitHub Pages
abstract: Zero-cost static hosting and CI/CD pipeline using Astro Starlight and actions/deploy-pages.
tags: [ci-cd, github-pages]
audience: [devops, developer]
---

The entire knowledge base—both the human HTML/WASM site and the AI agent Markdown tree—is compiled into a single static `dist/` directory and deployed via GitHub Actions.

## Base Path Configuration

For a GitHub Pages **project site** (`https://<user>.github.io/<repo>/`), `astro.config.mjs` must set:

```js
export default defineConfig({
  site: 'https://ramzpat.github.io',
  base: '/dual-kb-demo',
});
```

## Build Pipeline Order

1. `npm run build` — Astro Starlight builds HTML pages and Pagefind WASM shards into `dist/`.
2. `node scripts/build-agent-layer.mjs` — Reads `src/content/docs/` frontmatter and writes `llms.txt`, `overview.md`, `by-topic/*.md`, `by-audience/*.md`, and raw L2 `.md` twins into `dist/`.
3. `actions/upload-pages-artifact` + `actions/deploy-pages` — Publishes `dist/` to GitHub Pages.
