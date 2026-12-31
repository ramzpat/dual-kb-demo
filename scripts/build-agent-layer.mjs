import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

const DOCS_DIR = path.resolve('src/content/docs');
const DIST_DIR = path.resolve('dist');
const SITE_URL = 'https://ramzpat.github.io';
const BASE_PATH = '/dual-kb-demo';

function walkDocs(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkDocs(full));
    } else if (entry.isFile() && /\.(md|mdx)$/i.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function urlFor(relPath) {
  const clean = relPath.replace(/^\/+/, '');
  return `${SITE_URL}${BASE_PATH}/${clean}`;
}

function build() {
  if (!fs.existsSync(DIST_DIR)) {
    throw new Error(`dist/ not found at ${DIST_DIR}. Run "npm run build" first.`);
  }

  const files = walkDocs(DOCS_DIR);
  const docs = [];

  for (const file of files) {
    const rel = path.relative(DOCS_DIR, file).replace(/\\/g, '/');
    if (rel === 'index.mdx' || rel === 'index.md') continue;

    const raw = fs.readFileSync(file, 'utf8');
    const { data, content } = matter(raw);
    const parts = rel.split('/');
    const domain = parts.length > 1 ? parts[0] : 'general';
    const slug = rel.replace(/\.(md|mdx)$/i, '.md');

    docs.push({
      rel,
      slug,
      domain,
      title: data.title || slug,
      abstract: data.abstract || data.description || '',
      tags: Array.isArray(data.tags) ? data.tags : [],
      audience: Array.isArray(data.audience) ? data.audience : [],
      body: content.trim(),
    });
  }

  // 1. L2: Write clean raw .md twins into dist/
  for (const doc of docs) {
    const outPath = path.join(DIST_DIR, doc.slug);
    ensureDir(path.dirname(outPath));
    const l2Content = [
      `# ${doc.title}`,
      '',
      doc.abstract ? `> ${doc.abstract}` : '',
      '',
      `Domain: ${doc.domain} | Tags: ${doc.tags.join(', ')} | Audience: ${doc.audience.join(', ')}`,
      `HTML: ${urlFor(doc.slug.replace(/\.md$/, '/'))}`,
      '',
      '---',
      '',
      doc.body,
      '',
    ]
      .filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''))
      .join('\n');
    fs.writeFileSync(outPath, l2Content, 'utf8');
  }

  // Group by domain, tag, audience
  const byDomain = new Map();
  const byTopic = new Map();
  const byAudience = new Map();

  for (const doc of docs) {
    if (!byDomain.has(doc.domain)) byDomain.set(doc.domain, []);
    byDomain.get(doc.domain).push(doc);

    for (const tag of doc.tags) {
      if (!byTopic.has(tag)) byTopic.set(tag, []);
      byTopic.get(tag).push(doc);
    }
    for (const role of doc.audience) {
      if (!byAudience.has(role)) byAudience.set(role, []);
      byAudience.get(role).push(doc);
    }
  }

  // 2. L1: Write dist/<domain>/overview.md
  for (const [domain, items] of byDomain.entries()) {
    const outPath = path.join(DIST_DIR, domain, 'overview.md');
    ensureDir(path.dirname(outPath));
    const lines = [
      `# ${domain.charAt(0).toUpperCase() + domain.slice(1)} Overview (L1)`,
      '',
      `Documents in this domain: ${items.length}`,
      '',
      '## Documents (L2)',
      '',
      ...items.map(
        (d) =>
          `- [${d.title}](${urlFor(d.slug)}): ${d.abstract} *(tags: ${d.tags.join(', ')}; audience: ${d.audience.join(', ')})*`
      ),
      '',
    ];
    fs.writeFileSync(outPath, lines.join('\n'), 'utf8');
  }

  // 3. Multi-Facet: dist/by-topic/<tag>.md
  for (const [tag, items] of byTopic.entries()) {
    const outPath = path.join(DIST_DIR, 'by-topic', `${tag}.md`);
    ensureDir(path.dirname(outPath));
    const lines = [
      `# Topic: ${tag}`,
      '',
      `Matching documents: ${items.length}`,
      '',
      ...items.map((d) => `- [${d.title}](${urlFor(d.slug)}) (${d.domain}): ${d.abstract}`),
      '',
    ];
    fs.writeFileSync(outPath, lines.join('\n'), 'utf8');
  }

  // 4. Multi-Facet: dist/by-audience/<role>.md
  for (const [role, items] of byAudience.entries()) {
    const outPath = path.join(DIST_DIR, 'by-audience', `${role}.md`);
    ensureDir(path.dirname(outPath));
    const lines = [
      `# Audience: ${role}`,
      '',
      `Matching documents: ${items.length}`,
      '',
      ...items.map((d) => `- [${d.title}](${urlFor(d.slug)}) (${d.domain}): ${d.abstract}`),
      '',
    ];
    fs.writeFileSync(outPath, lines.join('\n'), 'utf8');
  }

  // 5. L0: dist/llms.txt
  const llmsLines = [
    '# Dual KB Demo (L0 Index)',
    '',
    '> Dual Human + AI-Agent Knowledge Base with zero vector database. Humans browse HTML + Pagefind WASM; AI agents navigate L0 (/llms.txt) -> L1 (/<domain>/overview.md) -> L2 (*.md).',
    '',
    '## Domains (L1 Overviews)',
    ...[...byDomain.keys()].sort().map((dom) => `- [${dom}](${urlFor(`${dom}/overview.md`)})`),
    '',
    '## Facet Indexes — By Topic',
    ...[...byTopic.keys()].sort().map((tag) => `- [${tag}](${urlFor(`by-topic/${tag}.md`)})`),
    '',
    '## Facet Indexes — By Audience',
    ...[...byAudience.keys()].sort().map((role) => `- [${role}](${urlFor(`by-audience/${role}.md`)})`),
    '',
    '## All Documents (L2 Raw Markdown)',
    ...docs.map((d) => `- [${d.title}](${urlFor(d.slug)}): ${d.abstract}`),
    '',
  ];
  fs.writeFileSync(path.join(DIST_DIR, 'llms.txt'), llmsLines.join('\n'), 'utf8');

  console.log(
    `[agent-layer] Generated llms.txt, ${byDomain.size} L1 overviews, ${byTopic.size} topic facets, ${byAudience.size} audience facets, and ${docs.length} L2 .md twins.`
  );
}

build();
