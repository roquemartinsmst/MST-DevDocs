'use client';

import { FileDown, Link2, Loader2 } from 'lucide-react';
import { useMemo, useState, useSyncExternalStore } from 'react';
import rates from '../../../config/estimator-rates.json';
import { cn } from '@/lib/cn';
import { Badge } from '@/components/ui/badge';
import { track } from '@/lib/analytics';

export type EstimateRow = {
  id: string;
  label: string;
  perTxUsd: number;
  perTxToken: number | null;
  symbol: string | null;
  daily: number;
  monthly: number;
  annual: number;
  highlight?: boolean;
  note: string;
};

const fmtUsd = (v: number) =>
  v < 0.01 && v > 0
    ? `${rates.fiat.symbol}${v.toFixed(Math.min(12, 1 - Math.floor(Math.log10(v))))}`
    : `${rates.fiat.symbol}${v.toLocaleString('en-US', { maximumFractionDigits: v < 100 ? 2 : 0 })}`;

export function computeEstimate(volume: number, txTypeId: string): EstimateRow[] {
  const tx = rates.txTypes.find((t) => t.id === txTypeId) ?? rates.txTypes[0];
  const rows: EstimateRow[] = rates.chains.map((c) => {
    const perTxToken = (tx.gas * c.gasPriceGwei) / 1e9;
    const perTxUsd = perTxToken * c.tokenPriceUsd;
    const daily = perTxUsd * volume;
    return {
      id: c.id,
      label: c.label,
      perTxUsd,
      perTxToken,
      symbol: c.symbol,
      daily,
      monthly: daily * 30,
      annual: daily * 365,
      highlight: 'highlight' in c ? Boolean(c.highlight) : false,
      note: `${tx.gas.toLocaleString('en-US')} gas × ${c.gasPriceGwei} gwei × ${rates.fiat.symbol}${c.tokenPriceUsd}/${c.symbol}`,
    };
  });
  const db = rates.privateDatabase;
  const dbDaily = (db.costPerMillionTxUsd * volume) / 1e6 + db.monthlyBaseUsd / 30;
  rows.push({
    id: 'db',
    label: db.label,
    perTxUsd: volume ? dbDaily / volume : 0,
    perTxToken: null,
    symbol: null,
    daily: dbDaily,
    monthly: dbDaily * 30,
    annual: dbDaily * 365,
    note: db.note,
  });
  return rows;
}

const presets = [1_000, 10_000, 100_000, 1_000_000];
const SEARCH_EVENT = 'mst-estimator-url';

function subscribeSearch(cb: () => void) {
  window.addEventListener('popstate', cb);
  window.addEventListener(SEARCH_EVENT, cb);
  return () => {
    window.removeEventListener('popstate', cb);
    window.removeEventListener(SEARCH_EVENT, cb);
  };
}

function getSearchSnapshot() {
  return window.location.search;
}

function getServerSearchSnapshot() {
  return '';
}

export function CostEstimator() {
  const search = useSyncExternalStore(subscribeSearch, getSearchSnapshot, getServerSearchSnapshot);
  const { volume, txType } = useMemo(() => {
    const q = new URLSearchParams(search);
    const rawVolume = q.get('volume');
    const v = rawVolume !== null && rawVolume !== '' ? Number(rawVolume) : NaN;
    const t = q.get('type');
    return {
      volume: Number.isFinite(v) && v >= 0 ? Math.min(v, 100_000_000) : 10_000,
      txType: t && rates.txTypes.some((x) => x.id === t) ? t : rates.txTypes[0].id,
    };
  }, [search]);
  const [copied, setCopied] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);

  function updateEstimate(nextVolume: number, nextTxType: string) {
    const url = new URL(window.location.href);
    url.searchParams.set('volume', String(nextVolume));
    url.searchParams.set('type', nextTxType);
    window.history.replaceState(null, '', url);
    window.dispatchEvent(new Event(SEARCH_EVENT));
  }

  const rows = useMemo(() => computeEstimate(volume, txType), [volume, txType]);
  const mst = rows.find((r) => r.id === 'mst')!;
  const max = Math.max(...rows.map((r) => r.annual));
  const tx = rates.txTypes.find((t) => t.id === txType)!;

  async function exportPdf() {
    setPdfBusy(true);
    try {
      const { downloadEstimatePdf } = await import('./estimate-pdf');
      await downloadEstimatePdf({ volume, txLabel: tx.label, rows, rates });
      track('Cost Estimator: PDF export', { type: txType });
    } finally {
      setPdfBusy(false);
    }
  }

  return (
    <div className="not-prose my-6 overflow-hidden rounded-2xl border border-fd-border bg-fd-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-fd-border bg-fd-background px-5 py-3">
        <p className="font-display font-semibold">Transaction Cost &amp; Throughput Estimator</p>
        {rates.isDemo && <Badge tone="warn">Demo prices (not live market data)</Badge>}
      </div>

      <div className="grid gap-6 p-5 lg:grid-cols-[minmax(0,20rem)_1fr]">
        <div className="space-y-5">
          <div>
            <label htmlFor="est-volume" className="eyebrow">
              Daily transactions
            </label>
            <input
              id="est-volume"
              type="number"
              min={1}
              max={100_000_000}
              value={volume}
              onChange={(e) => updateEstimate(Math.max(0, Math.min(100_000_000, Number(e.target.value))), txType)}
              className="mt-1.5 w-full rounded-lg border border-fd-border bg-fd-background px-3 py-2 font-mono text-lg tabular-nums outline-none focus:border-fd-primary"
            />
            <input
              aria-label="Daily transactions (log scale)"
              type="range"
              min={0}
              max={8}
              step={0.01}
              value={Math.log10(Math.max(1, volume))}
              onChange={(e) => updateEstimate(Math.round(10 ** Number(e.target.value)), txType)}
              className="mt-3 w-full accent-(--color-fd-primary)"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {presets.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => updateEstimate(p, txType)}
                  className={cn(
                    'rounded-md border border-fd-border px-2 py-0.5 font-mono text-xs hover:bg-fd-accent',
                    volume === p && 'border-fd-primary/40 bg-fd-accent text-fd-accent-foreground',
                  )}
                >
                  {p >= 1e6 ? `${p / 1e6}M` : `${p / 1e3}k`}
                </button>
              ))}
            </div>
          </div>

          <fieldset>
            <legend className="eyebrow">Transaction type</legend>
            <div className="mt-1.5 space-y-1.5">
              {rates.txTypes.map((t) => (
                <label
                  key={t.id}
                  className={cn(
                    'flex cursor-pointer items-start gap-2.5 rounded-lg border border-fd-border p-2.5 text-sm hover:bg-fd-muted/50',
                    txType === t.id && 'border-fd-primary/40 bg-fd-accent/60',
                  )}
                >
                  <input
                    type="radio"
                    name="txType"
                    value={t.id}
                    checked={txType === t.id}
                    onChange={() => updateEstimate(volume, t.id)}
                    className="mt-1 accent-(--color-fd-primary)"
                  />
                  <span>
                    <span className="font-medium">{t.label}</span>
                    <span className="block text-xs text-fd-muted-foreground">{t.description}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="rounded-lg bg-fd-muted/70 p-3 text-xs text-fd-muted-foreground">
            <p className="font-medium text-fd-foreground">Throughput check</p>
            <p className="mt-1">
              {volume.toLocaleString('en-US')} tx/day ≈ {(volume / 86400).toFixed(volume < 864 ? 3 : 1)} tx/s average.
              One {tx.label.toLowerCase()} uses {tx.gas.toLocaleString('en-US')} gas; a 30M-gas MST block every 3 s fits
              ~{Math.floor(30_000_000 / tx.gas).toLocaleString('en-US')} of them (~
              {Math.floor(30_000_000 / tx.gas / 3).toLocaleString('en-US')} tx/s at full blocks).
            </p>
          </div>
        </div>

        <div className="min-w-0 space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            {(
              [
                ['Daily', mst.daily],
                ['Monthly', mst.monthly],
                ['Annual', mst.annual],
              ] as const
            ).map(([k, v]) => (
              <div key={k} className="rounded-xl border border-fd-primary/25 bg-fd-accent/50 p-3">
                <p className="eyebrow">{k} on MST</p>
                <p className="mt-1 font-display text-xl font-semibold tabular-nums">{fmtUsd(v)}</p>
                <p className="font-mono text-[0.7rem] text-fd-muted-foreground">
                  {(mst.perTxToken! * volume * (k === 'Daily' ? 1 : k === 'Monthly' ? 30 : 365)).toLocaleString('en-US', {
                    maximumFractionDigits: 2,
                  })}{' '}
                  MSTC
                </p>
              </div>
            ))}
          </div>

          <div className="overflow-x-auto rounded-xl border border-fd-border">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="bg-fd-muted/60 text-left text-xs text-fd-muted-foreground">
                <tr>
                  <th className="px-3 py-2 font-medium">Platform</th>
                  <th className="px-3 py-2 font-medium">Per tx</th>
                  <th className="px-3 py-2 font-medium">Monthly</th>
                  <th className="px-3 py-2 font-medium">Annual</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className={cn('border-t border-fd-border align-top', r.highlight && 'bg-fd-accent/40')}>
                    <td className="px-3 py-2.5">
                      <p className="font-medium">{r.label}</p>
                      <p className="text-[0.7rem] text-fd-muted-foreground">{r.note}</p>
                      <div className="mt-1.5 h-1.5 w-full rounded-full bg-fd-muted">
                        <div
                          className={cn('h-1.5 rounded-full', r.highlight ? 'bg-fd-primary' : 'bg-fd-muted-foreground/40')}
                          style={{ width: `${Math.max(1.5, (r.annual / max) * 100)}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-3 py-2.5 font-mono text-xs tabular-nums">{fmtUsd(r.perTxUsd)}</td>
                    <td className="px-3 py-2.5 font-mono text-xs tabular-nums">{fmtUsd(r.monthly)}</td>
                    <td className="px-3 py-2.5 font-mono text-xs tabular-nums">{fmtUsd(r.annual)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[0.72rem] text-fd-muted-foreground">
              Prices &amp; gas as of <time className="font-mono">{new Date(rates.updatedAt).toUTCString()}</time> ·
              Source: {rates.source}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={async () => {
                  await navigator.clipboard.writeText(window.location.href);
                  setCopied(true);
                  track('Cost Estimator: share', { type: txType });
                  setTimeout(() => setCopied(false), 1500);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-fd-border px-3 py-1.5 text-sm hover:bg-fd-accent"
              >
                <Link2 className="size-4" />
                {copied ? 'Link copied' : 'Copy share link'}
              </button>
              <button
                type="button"
                onClick={exportPdf}
                disabled={pdfBusy}
                className="inline-flex items-center gap-1.5 rounded-lg bg-fd-primary px-3 py-1.5 text-sm font-medium text-fd-primary-foreground hover:bg-fd-primary/90 disabled:opacity-60"
              >
                {pdfBusy ? <Loader2 className="size-4 animate-spin" /> : <FileDown className="size-4" />}
                Export PDF
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
