'use client';

import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/cn';
import { track } from '@/lib/analytics';

export function CopyButton({
  value,
  label,
  event,
  className,
  showLabel = false,
}: {
  value: string;
  label: string;
  event?: string;
  className?: string;
  showLabel?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      aria-label={`Copy ${label}`}
      title={`Copy ${label}`}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          if (event) track(event, { label });
          setTimeout(() => setCopied(false), 1400);
        } catch {
          /* clipboard blocked */
        }
      }}
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-md border border-transparent px-1.5 py-1 text-xs text-fd-muted-foreground transition-colors hover:border-fd-border hover:bg-fd-muted hover:text-fd-foreground focus-visible:outline-2 focus-visible:outline-fd-ring',
        className,
      )}
    >
      {copied ? <Check className="size-3.5 text-(--color-ok)" /> : <Copy className="size-3.5" />}
      {showLabel && <span>{copied ? 'Copied' : label}</span>}
    </button>
  );
}
