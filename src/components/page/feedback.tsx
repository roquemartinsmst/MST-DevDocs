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
  const [comment, setComment] = useState('');
  const [sent, setSent] = useState(false);

  function rate(v: 'yes' | 'no') {
    setVote(v);
    track('Page feedback', { page, helpful: v });
  }

  return (
    <div className="not-prose mt-12 rounded-xl border border-fd-border bg-fd-card p-4" data-print-hide>
      {sent ? (
        <p className="text-sm">Thanks — your feedback helps us improve these docs.</p>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-medium">Was this page helpful?</p>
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
          {vote && (
            <form
              className="mt-3 space-y-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (comment.trim()) track('Page feedback comment', { page, helpful: vote });
                setSent(true);
              }}
            >
              <label htmlFor="fb-comment" className="text-xs text-fd-muted-foreground">
                {vote === 'yes' ? 'What worked well? (optional)' : 'What was missing or wrong? (optional)'} — please
                don&apos;t include personal data or wallet addresses.
              </label>
              <textarea
                id="fb-comment"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={3}
                maxLength={1000}
                className="w-full rounded-lg border border-fd-border bg-fd-background p-2 text-sm outline-none focus:border-fd-primary"
              />
              <button
                type="submit"
                className="rounded-lg bg-fd-primary px-3 py-1.5 text-sm font-medium text-fd-primary-foreground hover:bg-fd-primary/90"
              >
                Send feedback
              </button>
            </form>
          )}
        </>
      )}
    </div>
  );
}
