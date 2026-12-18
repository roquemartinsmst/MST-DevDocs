import { source } from '@/lib/source';
import { replaceNetworkTokens } from '@/lib/remark-network-vars';
import { createFromSource } from 'fumadocs-core/search/server';

// Structured data is taken from the raw MDX, so resolve {{network.field}} tokens
// before indexing; otherwise search results show the tokens instead of values.
export const { GET } = createFromSource(source, {
  buildIndex(page) {
    const { structuredData } = page.data;
    return {
      title: page.data.title,
      description: page.data.description,
      url: page.url,
      id: page.url,
      structuredData: {
        headings: structuredData.headings.map((h) => ({
          ...h,
          content: replaceNetworkTokens(h.content, page.path),
        })),
        contents: structuredData.contents.map((c) => ({
          ...c,
          content: replaceNetworkTokens(c.content, page.path),
        })),
      },
    };
  },
});
