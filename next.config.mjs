import { createMDX } from 'fumadocs-mdx/next';
import { readFileSync } from 'node:fs';

const withMDX = createMDX();
const legacy = JSON.parse(readFileSync(new URL('./config/redirects.json', import.meta.url), 'utf8'));

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  async redirects() {
    return [
      { source: '/docs', destination: '/docs/start-here', permanent: false },
      // Ecosystem examples are never duplicated in the docs (SRS Rule 9)
      { source: '/docs/ecosystem', destination: 'https://build.mstblockchain.com', statusCode: 301 },
      ...legacy.redirects.flatMap((r) => [
        { source: r.source, destination: r.destination, statusCode: 301 },
        { source: `${r.source}.md`, destination: `${r.destination}.md`, statusCode: 301 },
      ]),
    ];
  },
  async rewrites() {
    return [
      {
        source: '/docs/:path*.md',
        destination: '/llms.mdx/docs/:path*.md',
      },
      {
        source: '/docs/:path*.txt',
        destination: '/llms.mdx/docs/:path*.txt',
      },
    ];
  },
};

export default withMDX(config);
