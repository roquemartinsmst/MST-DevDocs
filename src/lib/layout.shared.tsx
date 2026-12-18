import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { githubRepoUrl } from './shared';
import { HeaderActions } from '@/components/header/header-actions';

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/MST-Logo-Official.png" alt="" width={28} height={26} className="h-[26px] w-auto object-contain" />
      <span className="flex items-baseline gap-1.5 leading-none">
        <span className="font-display text-[0.98rem] font-semibold tracking-tight">MST Chain</span>
        <span className="hidden text-[0.95rem] font-normal text-fd-muted-foreground sm:inline">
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
