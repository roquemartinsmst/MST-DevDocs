import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

const tones = {
  neutral: 'border-fd-border bg-fd-secondary text-fd-secondary-foreground',
  brand: 'border-fd-primary/25 bg-fd-accent text-fd-accent-foreground',
  ok: 'border-(--color-ok)/25 bg-(--color-ok-soft) text-(--color-ok)',
  warn: 'border-(--color-warn)/25 bg-(--color-warn-soft) text-(--color-warn)',
  info: 'border-(--color-info)/25 bg-(--color-info-soft) text-(--color-info)',
} as const;

export type BadgeTone = keyof typeof tones;

export function Badge({
  tone = 'neutral',
  children,
  className,
  icon,
}: {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
  icon?: ReactNode;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[0.7rem] font-medium leading-5 whitespace-nowrap',
        tones[tone],
        className,
      )}
    >
      {icon}
      {children}
    </span>
  );
}

export function statusTone(status: string): BadgeTone {
  if (status === 'live') return 'ok';
  if (status === 'pending') return 'warn';
  return 'neutral';
}
