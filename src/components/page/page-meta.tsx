import { BookOpen, Compass, FileCode2, GraduationCap, CalendarCheck2, Layers } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { getNetwork } from '@/lib/networks';

const typeMeta = {
  tutorial: { label: 'Tutorial', icon: GraduationCap, hint: 'Learning-oriented: follow along end to end.' },
  'how-to': { label: 'How-to guide', icon: Compass, hint: 'Task-oriented: steps to reach a specific goal.' },
  reference: { label: 'Reference', icon: FileCode2, hint: 'Information-oriented: exact, complete facts.' },
  explanation: { label: 'Explanation', icon: BookOpen, hint: 'Understanding-oriented: concepts and why.' },
} as const;

export type DocType = keyof typeof typeMeta;

export function PageMeta({
  type,
  networks,
  lastReviewed,
  status,
}: {
  type: DocType;
  networks: string[];
  lastReviewed: string;
  status: string;
}) {
  const t = typeMeta[type];
  const Icon = t.icon;
  const reviewed = new Date(`${lastReviewed}T00:00:00Z`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
  return (
    <div className="not-prose flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-fd-muted-foreground">
      <span title={t.hint}>
        <Badge tone="brand" icon={<Icon className="size-3" />}>
          {t.label}
        </Badge>
      </span>
      <span className="inline-flex items-center gap-1.5">
        <Layers className="size-3.5" />
        {networks
          .map((id) => {
            const n = getNetwork(id);
            return n ? `${n.shortName}${n.kind === 'mainnet' || n.evmVersion === 'osaka' ? ' · Osaka' : ''}` : id;
          })
          .join('  /  ')}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <CalendarCheck2 className="size-3.5" />
        Last reviewed {reviewed}
      </span>
      {status === 'needs-update' && <Badge tone="warn">Needs update</Badge>}
      {status === 'deprecated' && <Badge tone="neutral">Deprecated</Badge>}
      {status === 'draft' && <Badge tone="info">Draft</Badge>}
    </div>
  );
}
