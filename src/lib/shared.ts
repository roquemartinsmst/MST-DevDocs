import { createGetUrl } from 'fumadocs-core/source';

export const appName = 'MST Developer Docs';
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://docs.mstchain.com';
export const docsRoute = '/docs';
export const docsImageRoute = '/og/docs';

/**
 * GitHub repository used for "Edit this page" links.
 * Set `user`/`repo` once the docs repository is public; links are hidden while `user` is empty.
 */
export const gitConfig = {
  user: '',
  repo: 'mst-developer-docs',
  branch: 'main',
};

export const githubRepoUrl = gitConfig.user
  ? `https://github.com/${gitConfig.user}/${gitConfig.repo}`
  : undefined;

export const external = {
  website: 'https://mstchain.com',
  whitepaper: 'https://github.com/mst-chain/whitepaper/blob/main/WHITEPAPER.md',
  ecosystem: 'https://build.mstchain.com',
  buildGrants: 'https://build.mstchain.com/?view=grants&grant=build',
  validatorPortal: 'https://mstblockchain.com/portal/',
  bridgekey: 'https://bridgekey.io/',
  buddy: 'https://buddy.mstblockchain.com/',
  telegram: 'https://t.me/s/mstblockchain',
  whatsapp: 'https://whatsapp.com/channel/0029Vb6jTUk0VycBIjCEe11x',
  x: 'https://x.com/MSTChain',
  linkedin: 'https://www.linkedin.com/company/mstchain/',
  youtube: 'https://www.youtube.com/@MST_Blockchain',
  githubOrg: 'https://github.com/mst-chain',
  vibeKitNpm: 'https://www.npmjs.com/package/@mstblockchain/mst-vibe-kit',
  sdkNpm: 'https://www.npmjs.com/package/@mstblockchain/mst-sdk',
  sdkPypi: 'https://pypi.org/project/mst-sdk-python/',
  sdkPyGithub: 'https://github.com/Masterstroke-technosoft/mst-sdk-python',
  vibeKitGithub: 'https://github.com/Masterstroke-technosoft/mst-vibe-kit',
  mcp: 'https://mcp.mstblockchain.com/sse',
};

const getImageUrl = createGetUrl(docsImageRoute);

export function getPageImageUrl(page: { slugs: string[]; locale?: string }) {
  const segments = [...page.slugs, 'image.png'];

  return { segments, url: getImageUrl(segments, page.locale) };
}
