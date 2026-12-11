import { ExternalLink, Droplets, Terminal } from 'lucide-react';
import { chainIdHex, getNetwork, networks, type Network } from '@/lib/networks';
import canonical from '../../../config/canonical-contracts.json';
import { CopyButton } from '@/components/ui/copy-button';
import { Badge } from '@/components/ui/badge';
import { AddToWalletButton } from '@/components/wallet/add-to-wallet-button';
import { LiveBlock } from './live-block';
import { Pending } from './pending';

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[8.5rem_1fr] items-start gap-3 border-t border-fd-border py-2.5 first:border-t-0 max-sm:grid-cols-1 max-sm:gap-1">
      <dt className="text-xs text-fd-muted-foreground pt-0.5">{label}</dt>
      <dd className="min-w-0 text-sm">{children}</dd>
    </div>
  );
}

function Value({ value, label, mono = true }: { value: string | null | undefined; label: string; mono?: boolean }) {
  if (value == null || value === '') return <Pending />;
  return (
    <span className="inline-flex max-w-full items-center gap-1">
      <span className={mono ? 'font-mono text-[0.82rem] break-all' : ''}>{value}</span>
      <CopyButton value={value} label={label} event="Copy network value" />
    </span>
  );
}

export function NetworkCard({ network: n }: { network: Network }) {
  const hex = chainIdHex(n);
  const contracts = canonical.contracts.filter((c) => c.category !== 'System');
  const primaryRpc = n.rpc.http[0]?.url;
  return (
    <section
      id={`network-${n.id}`}
      className="not-prose scroll-mt-28 overflow-hidden rounded-lg border border-fd-border bg-fd-card"
    >
      <header className="flex items-start justify-between gap-4 border-b border-fd-border bg-fd-background px-5 py-4 max-sm:flex-col">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-lg font-semibold">{n.name}</h3>
            {n.status === 'pending' && <Badge tone="warn">Details pending</Badge>}
          </div>
          <p className="mt-1 text-sm text-fd-muted-foreground">{n.purpose}</p>
          <LiveBlock network={n.id} className="mt-2 inline-block text-xs text-fd-muted-foreground" />
        </div>
        <div className="shrink-0">
          <AddToWalletButton network={n.id} />
        </div>
      </header>

      <dl className="px-5 py-2">
        <Row label="Chain ID">
          {n.chainId == null ? (
            <Pending />
          ) : (
            <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <Value value={String(n.chainId)} label="chain ID (decimal)" />
              <Value value={hex} label="chain ID (hex)" />
            </span>
          )}
        </Row>
        <Row label="Currency">
          <span className="font-mono text-[0.82rem]">{n.token.symbol}</span>
          <span className="text-fd-muted-foreground">
            {' '}
            · {n.token.name ?? 'name pending'} · {n.token.decimals} decimals
          </span>
        </Row>
        <Row label="HTTP RPC">
          {n.rpc.http.length === 0 ? (
            <Pending />
          ) : (
            <ul className="space-y-1.5">
              {n.rpc.http.map((r) => (
                <li key={r.url} className="flex flex-wrap items-center gap-2">
                  <Value value={r.url} label="RPC URL" />
                  <Badge tone={r.official ? 'ok' : 'neutral'}>{r.official ? 'Official' : r.provider}</Badge>
                  <span className="text-xs text-fd-muted-foreground">{r.label}</span>
                </li>
              ))}
            </ul>
          )}
        </Row>
        <Row label="WebSocket RPC">
          {n.rpc.ws.length === 0 ? (
            <Pending text="Not published" />
          ) : (
            n.rpc.ws.map((r) => <Value key={r.url} value={r.url} label="WebSocket URL" />)
          )}
        </Row>
        <Row label="Block explorer">
          {n.explorer ? (
            <span className="inline-flex items-center gap-1">
              <a href={n.explorer.url} target="_blank" rel="noreferrer noopener" className="font-mono text-[0.82rem] text-fd-primary hover:underline">
                {n.explorer.url.replace('https://', '')}
              </a>
              <CopyButton value={n.explorer.url} label="explorer URL" />
              <ExternalLink className="size-3 text-fd-muted-foreground" />
            </span>
          ) : (
            <Pending />
          )}
        </Row>
        <Row label="EVM / Solidity">
          <span className="font-mono text-[0.82rem]">evmVersion: &quot;{n.solidity.evmVersion}&quot;</span>
          <span className="text-fd-muted-foreground"> · solc ≥ {n.solidity.minVersion}</span>
          {n.solidity.notes && <p className="mt-1 text-xs text-fd-muted-foreground">{n.solidity.notes}</p>}
        </Row>
        <Row label="Block time · gas">
          <span>{n.blockTimeSeconds ? `${n.blockTimeSeconds.toFixed(1)} s` : '—'}</span>
          <span className="text-fd-muted-foreground">
            {' '}
            · block gas limit {n.blockGasLimit ? n.blockGasLimit.toLocaleString('en-US') : 'pending'}
            {n.txGasCap ? ` · per-tx cap ${n.txGasCap.toLocaleString('en-US')}` : ''}
          </span>
        </Row>
        <Row label="Finality">
          {n.finality ? <span className="text-sm">{n.finality.replaceAll('`', '')}</span> : <Pending />}
        </Row>
        {n.kind === 'testnet' && (
          <Row label="Test tokens">
            {n.faucet ? (
              <span className="flex flex-wrap items-center gap-3">
                <a
                  href={n.faucet.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  data-faucet-link={n.id}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-fd-border px-2.5 py-1 text-sm font-medium hover:bg-fd-accent"
                >
                  <Droplets className="size-3.5 text-fd-primary" /> Get test tokens
                </a>
                {n.faucet.dripAmount && (
                  <span className="text-xs text-fd-muted-foreground">
                    Drip: {n.faucet.dripAmount}
                  </span>
                )}
              </span>
            ) : (
              <Pending />
            )}
          </Row>
        )}
        <Row label="Verify from CLI">
          {primaryRpc && n.chainId != null ? (
            <div className="space-y-1">
              <div className="flex items-center gap-1 rounded-md bg-fd-muted px-2 py-1">
                <Terminal className="size-3.5 shrink-0 text-fd-muted-foreground" />
                <code className="truncate font-mono text-[0.78rem]">cast chain-id --rpc-url {primaryRpc}</code>
                <CopyButton value={`cast chain-id --rpc-url ${primaryRpc}`} label="command" />
              </div>
              <p className="text-xs text-fd-muted-foreground">
                Expected output: <code className="font-mono">{n.chainId}</code>
              </p>
            </div>
          ) : (
            <Pending />
          )}
        </Row>
        <Row label="Canonical contracts">
          <ul className="space-y-1">
            {contracts.map((c) => {
              const addr = (c.addresses as Record<string, string | null>)[n.id];
              return (
                <li key={c.key} className="flex flex-wrap items-center gap-2">
                  <span className="w-40 text-xs text-fd-muted-foreground">{c.name}</span>
                  {addr ? <Value value={addr} label={`${c.name} address`} /> : <Pending />}
                </li>
              );
            })}
          </ul>
        </Row>
      </dl>
      <footer className="border-t border-fd-border px-5 py-2 text-[0.7rem] text-fd-muted-foreground">
        {n.lastVerified ? `Values verified against the live RPC on ${n.lastVerified}.` : 'Awaiting publication.'}
      </footer>
    </section>
  );
}

export function FaucetButton({ network: id = 'coral', label }: { network?: string; label?: string }) {
  const n = getNetwork(id);
  if (!n?.faucet) return null;
  return (
    <a
      href={n.faucet.url}
      target="_blank"
      rel="noreferrer noopener"
      data-faucet-link={n.id}
      className="not-prose inline-flex items-center gap-2 rounded-lg bg-fd-primary px-4 py-2 text-sm font-medium text-fd-primary-foreground shadow-sm transition-colors hover:bg-fd-primary/90"
    >
      <Droplets className="size-4" />
      {label ?? `Open ${n.shortName} Faucet`}
      <ExternalLink className="size-3.5 opacity-80" />
    </a>
  );
}

export function NetworkCards({ only }: { only?: string[] }) {
  const list = only ? networks.filter((n) => only.includes(n.id)) : networks;
  return (
    <div className="not-prose my-6 space-y-6">
      {list.map((n) => (
        <NetworkCard key={n.id} network={n} />
      ))}
    </div>
  );
}
