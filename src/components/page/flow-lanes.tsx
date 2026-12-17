import { ArrowDown, ArrowRight, type LucideIcon } from 'lucide-react';

export type FlowLane = {
  heading: string;
  where: string;
  steps: { num: string; title: string; body: string; icon: LucideIcon }[];
};

/** Three-stage protocol diagram: stacked on mobile, side by side from `md` up. */
export function FlowLanes({ lanes, caption }: { lanes: FlowLane[]; caption?: string }) {
  return (
    <figure className="not-prose my-6">
      <div className="flex flex-col gap-2 md:flex-row md:items-stretch">
        {lanes.map((lane, i) => (
          <div key={lane.heading} className="contents">
            {i > 0 && (
              <div className="flex shrink-0 items-center justify-center text-fd-muted-foreground" aria-hidden>
                <ArrowDown className="size-4 md:hidden" />
                <ArrowRight className="hidden size-4 md:block" />
              </div>
            )}
            <div className="min-w-0 flex-1 rounded-lg border border-fd-border bg-fd-card p-4">
              <p className="text-sm font-semibold text-fd-foreground">{lane.heading}</p>
              <p className="text-xs text-fd-muted-foreground">{lane.where}</p>
              <ol className="mt-4 space-y-4">
                {lane.steps.map(({ num, title, body, icon: Icon }) => (
                  <li key={num} className="flex gap-3">
                    <Icon className="mt-0.5 size-4 shrink-0 text-fd-primary" aria-hidden />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-fd-foreground">
                        {num}. {title}
                      </p>
                      <p className="text-xs leading-relaxed text-fd-muted-foreground">{body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        ))}
      </div>
      {caption && <figcaption className="mt-2 text-xs text-fd-muted-foreground">{caption}</figcaption>}
    </figure>
  );
}
