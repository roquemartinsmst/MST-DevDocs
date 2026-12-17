import { Badge } from '@/components/ui/badge';
import { getNetwork } from '@/lib/networks';

const typeLabel = {
  tutorial: 'Tutorial',
  'how-to': 'Guide',
  reference: 'Reference',
  explanation: 'Concept',
} as const;

export type DocType = keyof typeof typeLabel;

export function PageMeta({
  type,
  networks,
  status,
}: {
  type: DocType;
  networks: string[];
  status: string;
}) {
  const nets = networks
    .map((id) => getNetwork(id)?.shortName ?? id)
    .join(', ');

  const parts = [typeLabel[type], nets && `Networks: ${nets}`].filter(Boolean);

  return (
    <div className="not-prose flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.8125rem] text-fd-muted-foreground">
      {parts.map((p, i) => (
        <span key={i} className="inline-flex items-center gap-2">
          {i > 0 && <span aria-hidden className="text-fd-border">|</span>}
          {p}
        </span>
      ))}
      {status === 'needs-update' && <Badge tone="warn" className="ml-1">Needs update</Badge>}
      {status === 'deprecated' && <Badge tone="neutral" className="ml-1">Deprecated</Badge>}
      {status === 'draft' && <Badge tone="info" className="ml-1">Draft</Badge>}
      {status === 'in-design' && <Badge tone="info" className="ml-1">In design</Badge>}
      {status === 'coming-soon' && <Badge tone="info" className="ml-1">Coming soon</Badge>}
    </div>
  );
}
