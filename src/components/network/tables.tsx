import { AlertTriangle } from 'lucide-react';
import { Callout } from 'fumadocs-ui/components/callout';
import { getNetwork, networks, valueOrPending } from '@/lib/networks';
import changelog from '../../../config/changelog.json';
import canonical from '../../../config/canonical-contracts.json';
import { Badge } from '@/components/ui/badge';
import { CopyButton } from '@/components/ui/copy-button';
import { Pending } from './pending';

const th = 'px-3 py-2 text-left text-xs font-medium text-fd-muted-foreground';
const td = 'px-3 py-2.5 border-t border-fd-border align-top';

export function NetworkChangelog() {
  return (
    <ol className="not-prose relative my-8 space-y-8 border-l border-fd-border pl-6">
      {changelog.entries.map((e) => (
        <li key={e.id} id={e.id} className="relative scroll-mt-28">
          <span className="absolute top-1.5 -left-[1.95rem] size-3 rounded-full border-2 border-fd-background bg-fd-primary ring-1 ring-fd-border" />
          <div className="flex flex-wrap items-center gap-2 text-xs text-fd-muted-foreground">
            <time>{e.date ?? 'Date to be announced'}</time>
            <span>·</span>
            <span>{getNetwork(e.network)?.name}</span>
            <Badge tone={e.status === 'live' ? 'ok' : 'warn'}>{e.status === 'live' ? 'Live' : 'Upcoming'}</Badge>
            <code className="font-mono">{e.version}</code>
          </div>
          <h3 className="mt-1.5 font-display text-base font-semibold">{e.title}</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            {e.changes.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <p className="mt-3 rounded-lg border border-fd-border bg-fd-card px-3 py-2 text-sm">
            <span className="font-medium">Developer impact: </span>
            {e.impact}
          </p>
        </li>
      ))}
    </ol>
  );
}

export function CanonicalContracts() {
  const cols = networks.filter((n) => n.id !== 'legacy');
  return (
    <div className="not-prose my-6 overflow-x-auto rounded-lg border border-fd-border">
      <table className="w-full min-w-[540px] text-sm">
        <thead className="bg-fd-muted/60">
          <tr>
            <th className={th}>Contract</th>
            {cols.map((n) => (
              <th key={n.id} className={th}>{n.shortName}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {canonical.contracts.map((c) => (
            <tr key={c.key}>
              <td className={td}>
                <div className="font-medium">{c.name}</div>
                <div className="text-xs text-fd-muted-foreground">{c.category}</div>
              </td>
              {cols.map((n) => {
                const map = c.addresses as Record<string, string | null>;
                const hasEntry = n.id in map;
                const a = map[n.id];
                return (
                  <td key={n.id} className={td}>
                    {a ? (
                      <span className="inline-flex items-center gap-1 font-mono text-xs">
                        {a.slice(0, 8)}…{a.slice(-6)}
                        <CopyButton value={a} label={`${c.name} address`} />
                      </span>
                    ) : hasEntry ? (
                      <Pending text="Pending" />
                    ) : (
                      <span className="text-fd-muted-foreground">—</span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Inline value from the registry, e.g. <NetworkValue network="mainnet" field="chainId" /> */
export function NetworkValue({ network, field }: { network: string; field: string }) {
  const v = valueOrPending(network, field);
  if (v.startsWith('<')) return <Pending text="Pending" />;
  return <code>{v}</code>;
}

/** Shown on pages whose code samples target the default testnet while its details are unpublished. */
export function PendingNetworkNotice({ network = 'testnet' }: { network?: string }) {
  const n = getNetwork(network);
  if (!n || n.chainId != null) return null;
  const legacy = getNetwork('legacy');
  return (
    <Callout type="warn" title={`${n.name} details are being published`} icon={<AlertTriangle className="size-4" />}>
      Code samples below show placeholders such as <code>{`<${n.shortName.toUpperCase()}_RPC>`}</code> until {n.name}&apos;s
      chain ID and RPC go live. Meanwhile you can follow along on {legacy?.name} (chain ID{' '}
      <code>{legacy?.chainId}</code>, RPC <code>{legacy?.rpc.http[0]?.url}</code>). It runs pre-Osaka rules, so set{' '}
      <code>evmVersion: &quot;{legacy?.solidity.evmVersion}&quot;</code>.
    </Callout>
  );
}
