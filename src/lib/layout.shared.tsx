import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { githubRepoUrl } from './shared';
import { HeaderActions } from '@/components/header/header-actions';

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/mst-mark.svg" alt="" width={26} height={26} className="size-[26px]" />
      <span className="flex items-baseline gap-1.5 leading-none">
        <span className="font-display text-[0.98rem] font-semibold tracking-tight">MST Blockchain</span>
        <span className="hidden font-mono text-[0.7rem] uppercase tracking-wider text-fd-muted-foreground sm:inline">
          Docs
        </span>
      </span>
    </span>
  );
}

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: <Logo />,
      url: '/',
    },
    githubUrl: githubRepoUrl,
    links: [
      {
        type: 'custom',
        on: 'nav',
        secondary: true,
        children: <HeaderActions />,
      },
    ],
  };
}
