import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  site: 'https://ramzpat.github.io',
  base: '/dual-kb-demo',
  integrations: [
    starlight({
      title: 'Dual KB Demo',
      description: 'Human + AI-Agent Knowledge Base (L0/L1/L2 + Pagefind)',
      components: {
        MarkdownContent: './src/components/PagefindFilters.astro',
      },
      sidebar: [
        {
          label: 'Architecture',
          autogenerate: { directory: 'architecture' },
        },
        {
          label: 'Operations',
          autogenerate: { directory: 'operations' },
        },
      ],
    }),
  ],
});
