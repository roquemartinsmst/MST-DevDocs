import { Check, Minus, X, AlertTriangle } from 'lucide-react';
import { Callout } from 'fumadocs-ui/components/callout';
import { chainIdHex, getNetwork, liveNetworks, networks, valueOrPending } from '@/lib/networks';
import features from '../../../config/evm-features.json';
import changelog from '../../../config/changelog.json';
import canonical from '../../../config/canonical-contracts.json';
import { Badge, statusTone } from '@/components/ui/badge';
import { CopyButton } from '@/components/ui/copy-button';
import { Pending } from './pending';

function Cell({ v }: { v: boolean | null }) {
  if (v === true) return <Check aria-label="Supported" className="mx-auto size-4 text-(--color-ok)" />;
  if (v === false) return <X aria-label="Not supported" className="mx-auto size-4 text-fd-primary" />;
  return <Minus aria-label="Not yet verified" className="mx-auto size-4 text-fd-muted-foreground" />;
}

const th = 'px-3 py-2 text-left text-xs font-medium text-fd-muted-foreground';
const td = 'px-3 py-2.5 border-t border-fd-border align-top';

/** SRS Rule 8 — only rendered while two or more networks are live. */
export function CompatibilityMatrix() {
  const live = liveNetworks.length;
  if (live < 2) {
    return (
      <Callout type="info" title="Only one network is live">
        The compatibility matrix appears automatically when two or more networks are live at the same time.
      </Callout>
    );
  }
  const rows: [string, (id: string) => React.ReactNode][] = [
    ['Status', (id) => {
      const n = getNetwork(id)!;
      return <Badge tone={statusTone(n.status)}>{n.statusLabel}</Badge>;
    }],
    ['Chain ID', (id) => {
      const n = getNetwork(id)!;
      return n.chainId == null ? <Pending text="Pending" /> : <code>{n.chainId} ({chainIdHex(n)})</code>;
    }],
    ['EVM version', (id) => <code>{getNetwork(id)!.solidity.evmVersion}</code>],
    ['Solidity', (id) => <code>≥ {getNetwork(id)!.solidity.minVersion}</code>],
    ['Block time', (id) => `${getNetwork(id)!.blockTimeSeconds ?? '—'} s`],
    ['Finality', (id) => getNetwork(id)!.finality?.replaceAll('`', '') ?? <Pending text="Pending" />],
    ['Block gas limit', (id) => getNetwork(id)!.blockGasLimit?.toLocaleString('en-US') ?? <Pending text="Pending" />],
    ['Per-tx gas cap', (id) => getNetwork(id)!.txGasCap?.toLocaleString('en-US') ?? 'None (pre-Osaka)'],
    ['Faucet', (id) => {
      const f = getNetwork(id)!.faucet;
      return f ? <a href={f.url} className="text-fd-primary hover:underline">{f.url.replace('https://', '')}</a> : getNetwork(id)!.kind === 'mainnet' ? '—' : <Pending text="Pending" />;
    }],
    ['Explorer', (id) => {
      const e = getNetwork(id)!.explorer;
      return e ? <a href={e.url} className="text-fd-primary hover:underline">{e.url.replace('https://', '')}</a> : <Pending text="Pending" />;
    }],
  ];
  return (
    <div className="not-prose my-6 overflow-x-auto rounded-xl border border-fd-border">
      <table className="w-full min-w-[640px] text-sm">
        <thead className="bg-fd-muted/60">
          <tr>
            <th className={th}>Parameter</th>
            {networks.map((n) => (
              <th key={n.id} className={th}>{n.name}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, render]) => (
            <tr key={label}>
              <td className={`${td} text-fd-muted-foreground`}>{label}</td>
              {networks.map((n) => (
                <td key={n.id} className={td}>{render(n.id)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function EvmFeatureMatrix({ kind }: { kind?: 'opcode' | 'precompile' | 'rule' }) {
  const list = kind ? features.features.filter((f) => f.kind === kind) : features.features;
  return (
    <div className="not-prose my-6 overflow-x-auto rounded-xl border border-fd-border">
      <table className="w-full min-w-[680px] text-sm">
        <thead className="bg-fd-muted/60">
          <tr>
            <th className={th}>Feature</th>
            <th className={th}>Code / address</th>
            <th className={th}>Fork · EIP</th>
            {networks.map((n) => (
              <th key={n.id} className={`${th} text-center`}>{n.shortName}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {list.map((f) => (
            <tr key={f.id} className={f.fork === 'Osaka' ? 'bg-fd-accent/40' : undefined}>
              <td className={`${td} font-medium`}>{f.name}</td>
              <td className={`${td} font-mono text-xs`}>{f.code}</td>
              <td className={`${td} text-xs text-fd-muted-foreground`}>
                {f.fork}
                {f.eip && (
                  <>
                    {' · '}
                    <a className="text-fd-primary hover:underline" href={`https://eips.ethereum.org/EIPS/eip-${f.eip}`}>
                      EIP-{f.eip}
                    </a>
                  </>
                )}
              </td>
              {networks.map((n) => (
                <td key={n.id} className={`${td} text-center`}>
                  <Cell v={(f.support as Record<string, boolean | null>)[n.id]} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="border-t border-fd-border px-3 py-2 text-[0.7rem] text-fd-muted-foreground">
        ✓ verified by on-chain probe · ✕ not available · – not yet verified. Osaka rows highlighted.
      </p>
    </div>
  );
}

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
  return (
    <div className="not-prose my-6 overflow-x-auto rounded-xl border border-fd-border">
      <table className="w-full min-w-[720px] text-sm">
        <thead className="bg-fd-muted/60">
          <tr>
            <th className={th}>Contract</th>
            {networks.map((n) => (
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
              {networks.map((n) => {
                const a = (c.addresses as Record<string, string | null>)[n.id];
                return (
                  <td key={n.id} className={td}>
                    {a ? (
                      <span className="inline-flex items-center gap-1 font-mono text-xs">
                        {a.slice(0, 8)}…{a.slice(-6)}
                        <CopyButton value={a} label={`${c.name} address`} />
                      </span>
                    ) : (
                      <Pending text="Pending" />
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
