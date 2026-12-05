import { source } from '@/lib/source';
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  MarkdownCopyButton,
  ViewOptionsPopover,
} from 'fumadocs-ui/layouts/notebook/page';
import { notFound } from 'next/navigation';
import { getMDXComponents } from '@/components/mdx';
import type { Metadata } from 'next';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import { FileText, Pencil } from 'lucide-react';
import { getPageImageUrl, gitConfig, githubRepoUrl, siteUrl } from '@/lib/shared';
import { PageMeta } from '@/components/page/page-meta';
import { Feedback } from '@/components/page/feedback';
import { effectiveStatus } from '@/lib/freshness';

export default async function Page(props: PageProps<'/docs/[[...slug]]'>) {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  const MDX = page.data.body;
  const markdownUrl = `${page.url}.md`;
  const editUrl = githubRepoUrl
    ? `${githubRepoUrl}/blob/${gitConfig.branch}/content/docs/${encodeURI(page.path)}`
    : undefined;

  return (
    <DocsPage toc={page.data.toc} full={page.data.full} tableOfContent={{ style: 'clerk' }}>
      <PageMeta
        type={page.data.type}
        networks={page.data.networks}
        lastReviewed={page.data.lastReviewed}
        status={effectiveStatus(page.data.status, page.data.networks, page.data.lastReviewed)}
      />
      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsDescription className="mb-0">{page.data.description}</DocsDescription>
      <div className="flex flex-row flex-wrap items-center gap-2 border-b pb-6">
        <MarkdownCopyButton markdownUrl={markdownUrl} />
        <ViewOptionsPopover markdownUrl={markdownUrl} githubUrl={editUrl} pageUrl={`${siteUrl}${page.url}`} />
        <a
          href={markdownUrl}
          className="inline-flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-sm text-fd-muted-foreground hover:bg-fd-accent hover:text-fd-accent-foreground"
        >
          <FileText className="size-3.5" />
          View .md
        </a>
      </div>
      <DocsBody>
        <MDX
          components={getMDXComponents({
            a: createRelativeLink(source, page),
          })}
        />
        <Feedback page={page.url} />
        {editUrl && (
          <a
            href={editUrl}
            className="not-prose mt-4 inline-flex items-center gap-1.5 text-sm text-fd-muted-foreground hover:text-fd-foreground"
          >
            <Pencil className="size-3.5" /> Edit this page on GitHub
          </a>
        )}
      </DocsBody>
    </DocsPage>
  );
}

export async function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata(props: PageProps<'/docs/[[...slug]]'>): Promise<Metadata> {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  return {
    title: page.data.title,
    description: page.data.description,
    openGraph: {
      images: getPageImageUrl(page).url,
    },
  };
}
