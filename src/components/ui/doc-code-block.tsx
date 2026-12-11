'use client';

import Link from 'next/link';
import { CodeBlock, Pre, type CodeBlockProps } from 'fumadocs-ui/components/codeblock';
import { Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import {
  buildPlaygroundHref,
  inferSolidityFileName,
  isRunnableSoliditySnippet,
} from '@/lib/solidity-snippet';

function extractPreText(pre: HTMLPreElement | null): string {
  if (!pre) return '';
  const clone = pre.cloneNode(true) as HTMLPreElement;
  clone.querySelectorAll('.nd-copy-ignore').forEach((node) => {
    node.replaceWith('\n');
  });
  return clone.textContent ?? '';
}

/**
 * Enhances Fumadocs code blocks with a "Run in Playground" action whenever the block
 * contains a self-contained Solidity contract that can compile in the browser.
 */
export function DocCodeBlock({ children, title, ...props }: CodeBlockProps) {
  const figureRef = useRef<HTMLElement>(null);
  const [playgroundHref, setPlaygroundHref] = useState<string | null>(null);

  useEffect(() => {
    const figure = figureRef.current;
    const pre = figure?.querySelector('pre') ?? null;
    if (!pre) return;

    const codeEl = pre.querySelector('code');
    const langMatch = codeEl?.className.match(/language-(\w+)/);
    const lang =
      figure?.dataset.language ??
      pre.dataset.language ??
      langMatch?.[1] ??
      '';
    const titleStr = typeof title === 'string' ? title.trim() : '';
    const hasSolTitle = titleStr.endsWith('.sol');
    const hasOtherExt = /\.[a-z0-9]+$/i.test(titleStr) && !hasSolTitle;
    const isKnownOtherLang = Boolean(lang) && lang !== 'solidity' && lang !== 'sol';

    if (isKnownOtherLang || hasOtherExt) {
      return;
    }

    const code = extractPreText(pre);
    if (!isRunnableSoliditySnippet(code)) return;

    const fileName = inferSolidityFileName(code, titleStr);
    setPlaygroundHref(buildPlaygroundHref({ fileName, code }));
  }, [title]);

  return (
    <CodeBlock
      ref={figureRef}
      title={title}
      {...props}
      Actions={({ className, children: actionChildren }) => (
        <div className={cn('flex items-center gap-1.5 empty:hidden', className)}>
          {playgroundHref && (
            <Link
              href={playgroundHref}
              className="inline-flex items-center gap-1 rounded-md border border-fd-border bg-fd-background px-2 py-0.5 text-[11px] font-medium text-fd-foreground no-underline transition-colors hover:border-fd-primary/40 hover:text-fd-primary"
              title="Compile & execute this contract in Solidity Playground"
            >
              <Play className="size-3 text-fd-primary" aria-hidden="true" />
              Execute in Playground
            </Link>
          )}
          {actionChildren}
        </div>
      )}
    >
      <Pre>{children}</Pre>
    </CodeBlock>
  );
}
