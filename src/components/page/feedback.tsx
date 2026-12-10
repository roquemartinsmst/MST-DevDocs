'use client';

import { ThumbsDown, ThumbsUp } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/cn';
import { track } from '@/lib/analytics';

/**
 * "Was this helpful?" (SRS §3.2). The rating is sent as an anonymous Plausible
 * event. Free-text comments are not stored by the site; they will be routed
 * to a Slack webhook / GitHub Discussions once that endpoint is configured.
 */
export function Feedback({ page }: { page: string }) {
  const [vote, setVote] = useState<'yes' | 'no' | null>(null);

  function rate(v: 'yes' | 'no') {
    setVote(v);
    track('Page feedback', { page, helpful: v });
  }

  return (
    <div className="not-prose mt-12 rounded-xl border border-fd-border bg-fd-card p-4" data-print-hide>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-medium">
          {vote ? 'Thanks, your feedback helps us improve these docs.' : 'Was this page helpful?'}
        </p>
        <div className="flex gap-2">
          {(['yes', 'no'] as const).map((v) => {
            const Icon = v === 'yes' ? ThumbsUp : ThumbsDown;
            return (
              <button
                key={v}
                type="button"
                onClick={() => rate(v)}
                aria-pressed={vote === v}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg border border-fd-border px-3 py-1.5 text-sm transition-colors hover:bg-fd-accent',
                  vote === v && 'border-fd-primary/40 bg-fd-accent text-fd-accent-foreground',
                )}
              >
                <Icon className="size-3.5" />
                {v === 'yes' ? 'Yes' : 'No'}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
