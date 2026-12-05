import { Clock } from 'lucide-react';

/** Visible placeholder for registry values that are not published yet. */
export function Pending({ text = 'Pending publication' }: { text?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded border border-dashed border-(--color-warn)/40 bg-(--color-warn-soft) px-1.5 py-0.5 text-xs text-(--color-warn)">
      <Clock className="size-3" />
      {text}
    </span>
  );
}
