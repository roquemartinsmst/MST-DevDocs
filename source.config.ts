import { defineConfig } from 'fumadocs-mdx/config';
import { remarkNetworkVars } from './src/lib/remark-network-vars';

export default defineConfig({
  mdxOptions: {
    // run first so code tabs / Shiki / search / llms.txt all see resolved values
    remarkPlugins: (v) => [remarkNetworkVars, ...v],
    rehypeCodeOptions: {
      themes: { light: 'github-light', dark: 'github-dark-dimmed' },
    },
  },
});
