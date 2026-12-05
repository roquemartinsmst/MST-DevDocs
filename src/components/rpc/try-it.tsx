'use client';

import { Loader2, Play, RotateCcw } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { formatUnits, hexToBigInt, isHex } from 'viem';
import { cn } from '@/lib/cn';
import { liveNetworks, getNetwork } from '@/lib/networks';
import { exampleParams, getMethod, rpcCall, rpcMethods, rpcUrl } from '@/lib/rpc';
import { CopyButton } from '@/components/ui/copy-button';
import { track } from '@/lib/analytics';

function decodeHint(method: string, result: unknown): string | null {
  if (typeof result !== 'string' || !isHex(result) || result.length > 66 || result === '0x') return null;
  try {
    const n = hexToBigInt(result);
    if (method === 'eth_getBalance') return `${formatUnits(n, 18)} MSTC`;
    if (method === 'eth_gasPrice' || method === 'eth_maxPriorityFeePerGas') return `${formatUnits(n, 9)} gwei`;
    if (method === 'eth_chainId' || method === 'eth_blockNumber' || method === 'net_peerCount' || method === 'eth_estimateGas' || method === 'eth_getTransactionCount')
      return n.toLocaleString('en-US');
  } catch {
    return null;
  }
  return null;
}

export function NetworkSelect({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  return (
    <div role="radiogroup" aria-label="Network" className="inline-flex rounded-lg border border-fd-border bg-fd-muted p-0.5">
      {liveNetworks.map((n) => (
        <button
          key={n.id}
          type="button"
          role="radio"
          aria-checked={value === n.id}
          onClick={() => onChange(n.id)}
          className={cn(
            'rounded-md px-2.5 py-1 text-xs transition-colors',
            value === n.id ? 'bg-fd-background font-medium shadow-sm' : 'text-fd-muted-foreground hover:text-fd-foreground',
          )}
        >
          {n.shortName}
        </button>
      ))}
    </div>
  );
}

export function TryItPanel({
  method: initialMethod,
  selectable = false,
  className,
}: {
  method: string;
  selectable?: boolean;
  className?: string;
}) {
  const [method, setMethod] = useState(initialMethod);
  const [network, setNetwork] = useState(liveNetworks[0]?.id ?? 'mainnet');
  const def = getMethod(method);
  const defaultParams = useMemo(
    () => (def ? JSON.stringify(exampleParams(def, network), null, 2) : '[]'),
    [def, network],
  );
  const [params, setParams] = useState(defaultParams);
  const [busy, setBusy] = useState(false);
  const [out, setOut] = useState<{ status: number; ms: number; json: unknown } | null>(null);
  const [err, setErr] = useState<string | null>(null);

  function selectMethodOrNetwork(nextMethod: string, nextNetwork: string) {
    const nextDef = getMethod(nextMethod);
    setMethod(nextMethod);
    setNetwork(nextNetwork);
    setParams(nextDef ? JSON.stringify(exampleParams(nextDef, nextNetwork), null, 2) : '[]');
    setOut(null);
    setErr(null);
  }

  // eth_getBlockByHash needs a real hash: prefill from the latest block
  useEffect(() => {
    if (method !== 'eth_getBlockByHash') return;
    const url = rpcUrl(network);
    if (!url) return;
    let cancelled = false;
    rpcCall(url, 'eth_getBlockByNumber', ['latest', false]).then(({ json }) => {
      if (cancelled) return;
      const hash = (json as { result?: { hash?: string } }).result?.hash;
      if (hash) setParams(JSON.stringify([hash, false], null, 2));
    });
    return () => {
      cancelled = true;
    };
  }, [method, network]);

  if (!def) return null;
  const url = rpcUrl(network);
  const net = getNetwork(network);

  async function run() {
    if (!url || !def) return;
    setErr(null);
    let parsed: unknown;
    try {
      parsed = JSON.parse(params);
      if (!Array.isArray(parsed)) throw new Error('Params must be a JSON array');
    } catch (e) {
      setErr((e as Error).message);
      return;
    }
    setBusy(true);
    try {
      const r = await rpcCall(url, def.name, parsed as unknown[]);
      setOut(r);
      track('RPC Try It', { method: def.name, network });
    } catch (e) {
      setErr(`Request failed: ${(e as Error).message}`);
    } finally {
      setBusy(false);
    }
  }

  const result = (out?.json as { result?: unknown })?.result;
  const hint = decodeHint(def.name, result);
  const body = JSON.stringify({ jsonrpc: '2.0', id: 1, method: def.name, params: safeParse(params) });
  const curl = `curl -s -X POST ${url ?? '<RPC_URL>'} \\\n  -H "Content-Type: application/json" \\\n  -d '${body}'`;

  return (
    <div className={cn('not-prose overflow-hidden rounded-2xl border border-fd-border bg-fd-card', className)}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-fd-border bg-fd-background px-4 py-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className="rounded bg-(--color-ok-soft) px-1.5 py-0.5 font-mono text-[0.65rem] font-semibold text-(--color-ok)">POST</span>
          {selectable ? (
            <select
              aria-label="Method"
              value={method}
              onChange={(e) => selectMethodOrNetwork(e.target.value, network)}
              className="max-w-[16rem] rounded-md border border-fd-border bg-fd-background px-2 py-1 font-mono text-sm"
            >
              {rpcMethods.map((m) => (
                <option key={m.name} value={m.name} disabled={!m.tryIt}>
                  {m.name}
                  {!m.tryIt ? ' (write — disabled)' : ''}
                </option>
              ))}
            </select>
          ) : (
            <span className="font-mono text-sm font-medium">{def.name}</span>
          )}
        </div>
        <NetworkSelect value={network} onChange={(nextNetwork) => selectMethodOrNetwork(method, nextNetwork)} />
      </div>

      <div className="grid gap-0 lg:grid-cols-2">
        <div className="border-fd-border p-4 lg:border-r">
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor={`params-${def.name}`} className="eyebrow">
              Params (JSON array)
            </label>
            <button
              type="button"
              onClick={() => setParams(defaultParams)}
              className="inline-flex items-center gap-1 text-xs text-fd-muted-foreground hover:text-fd-foreground"
            >
              <RotateCcw className="size-3" /> Reset
            </button>
          </div>
          <textarea
            id={`params-${def.name}`}
            value={params}
            onChange={(e) => setParams(e.target.value)}
            spellCheck={false}
            rows={Math.min(10, Math.max(3, params.split('\n').length))}
            className="w-full resize-y rounded-lg border border-fd-border bg-fd-background p-2.5 font-mono text-[0.78rem] leading-relaxed outline-none focus:border-fd-primary"
          />
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={run}
              disabled={busy || !def.tryIt || !url}
              className="inline-flex items-center gap-1.5 rounded-lg bg-fd-primary px-3.5 py-2 text-sm font-medium text-fd-primary-foreground shadow-sm hover:bg-fd-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy ? <Loader2 className="size-4 animate-spin" /> : <Play className="size-4" />}
              {def.tryIt ? 'Send request' : 'Write method — not executable'}
            </button>
            <span className="truncate font-mono text-[0.7rem] text-fd-muted-foreground">{url}</span>
          </div>
          {err && <p className="mt-2 text-xs text-(--color-warn)">{err}</p>}
          <details className="mt-4">
            <summary className="cursor-pointer text-xs text-fd-muted-foreground">Equivalent cURL</summary>
            <div className="relative mt-2">
              <pre className="overflow-x-auto rounded-lg bg-fd-muted p-2.5 pr-9 font-mono text-[0.72rem]">{curl}</pre>
              <CopyButton value={curl} label="cURL" className="absolute top-1.5 right-1.5" event="Copy code" />
            </div>
          </details>
        </div>

        <div className="min-w-0 p-4">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="eyebrow">Response</span>
            {out && (
              <span className="text-[0.7rem] text-fd-muted-foreground">
                HTTP {out.status} · {out.ms} ms · {net?.shortName}
              </span>
            )}
          </div>
          {out ? (
            <>
              {hint && (
                <p className="mb-2 rounded-md bg-fd-accent px-2 py-1 text-xs text-fd-accent-foreground">
                  Decoded: <span className="font-mono">{hint}</span>
                </p>
              )}
              <div className="relative">
                <pre className="max-h-80 overflow-auto rounded-lg border border-fd-border bg-fd-background p-2.5 font-mono text-[0.72rem] leading-relaxed">
                  {JSON.stringify(out.json, null, 2)}
                </pre>
                <CopyButton value={JSON.stringify(out.json, null, 2)} label="response" className="absolute top-1.5 right-1.5" />
              </div>
            </>
          ) : (
            <div className="flex h-32 items-center justify-center rounded-lg border border-dashed border-fd-border text-xs text-fd-muted-foreground">
              Read-only calls run live against the selected network.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function safeParse(s: string) {
  try {
    return JSON.parse(s);
  } catch {
    return [];
  }
}
