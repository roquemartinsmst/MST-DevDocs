'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import updatesJson from '../../../config/updates.json';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/cn';

type Category = 'all' | 'network' | 'sdk' | 'docs';

export type UpdateEntry = {
  id: string;
  date: string;
  category: Exclude<Category, 'all'>;
  tag: string;
  title: string;
  summary: string;
  action: string | null;
  links: { label: string; href: string }[];
};

const entries = updatesJson.entries as UpdateEntry[];

const tabs: { id: Category; label: string }[] = [
  { id: 'all', label: 'All updates' },
  { id: 'network', label: 'Network' },
  { id: 'sdk', label: 'SDKs & CLI' },
  { id: 'docs', label: 'Docs & Guides' },
];

const categoryTone: Record<UpdateEntry['category'], 'brand' | 'ok' | 'info'> = {
  network: 'ok',
  sdk: 'brand',
  docs: 'info',
};

export function DeveloperUpdates() {
  const [filter, setFilter] = useState<Category>('all');
  const visible = filter === 'all' ? entries : entries.filter((e) => e.category === filter);

  return (
    <div className="not-prose my-6 space-y-6">
      <div role="tablist" aria-label="Filter updates" className="flex flex-wrap gap-1.5">
        {tabs.map((t) => {
          const active = filter === t.id;
          return (
            <button
              key={t.id}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => setFilter(t.id)}
              className={cn(
                'rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors',
                active
                  ? 'border-fd-primary/40 bg-fd-accent text-fd-accent-foreground'
                  : 'border-fd-border bg-fd-card text-fd-muted-foreground hover:text-fd-foreground',
              )}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      <ol className="relative space-y-6 border-l border-fd-border pl-6">
        {visible.map((e) => (
          <li key={e.id} id={e.id} className="relative scroll-mt-28 rounded-2xl border border-fd-border bg-fd-card p-5">
            <span className="absolute top-6 -left-[1.95rem] size-3 rounded-full border-2 border-fd-background bg-fd-primary ring-1 ring-fd-border" />
            <div className="flex flex-wrap items-center gap-2 text-xs text-fd-muted-foreground">
              <time className="font-mono">{e.date}</time>
              <Badge tone={categoryTone[e.category]}>{e.tag}</Badge>
              {e.action && <Badge tone="warn">{e.action}</Badge>}
            </div>
            <h3 className="mt-2 font-display text-base font-semibold text-fd-foreground">{e.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-fd-muted-foreground">{e.summary}</p>
            {e.links.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {e.links.map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    className="inline-flex items-center gap-1 rounded-md border border-fd-border bg-fd-background px-2.5 py-1 text-xs font-medium hover:border-fd-primary/40 hover:text-fd-primary"
                  >
                    {l.label} <ArrowRight className="size-3" />
                  </Link>
                ))}
              </div>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
