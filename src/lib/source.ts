import { llms, loader } from 'fumadocs-core/source';
import { lucideIconsPlugin } from 'fumadocs-core/source/lucide-icons';
import { docsRoute } from './shared';
import { replaceNetworkTokens } from './remark-network-vars';
import { defineDocs } from 'fumadocs-mdx/macro';
import { metaSchema, pageSchema } from 'fumadocs-core/source/schema';
import { z } from 'zod';

/**
 * Every page declares exactly one Diátaxis content type plus freshness metadata
 * (SRS Rule 7). The build fails if a page omits them.
 */
export const docTypes = ['tutorial', 'how-to', 'reference', 'explanation'] as const;

const docs = defineDocs({
  dir: 'content/docs',
  docs: {
    schema: pageSchema.extend({
      type: z.enum(docTypes),
      networks: z.array(z.enum(['mainnet', 'coral', 'legacy'])).default(['mainnet', 'coral']),
      lastReviewed: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      status: z
        .enum(['draft', 'in-review', 'published', 'needs-update', 'deprecated', 'in-design', 'coming-soon'])
        .default('published'),
    }),
    postprocess: {
      includeProcessedMarkdown: true,
    },
  },
  meta: {
    schema: metaSchema,
  },
});

export const source = loader({
  baseUrl: docsRoute,
  source: docs.toFumadocsSource(),
  plugins: [lucideIconsPlugin()],
});

// Processed Markdown keeps the raw {{network.field}} tokens, so resolve them here too.
export const docsLlms = llms(source, {
  renderPage: async (page) => `# ${page.data.title} (${page.url})

${replaceNetworkTokens(await page.data.getText('processed'), page.path)}`,
});
