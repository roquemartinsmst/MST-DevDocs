'use client';

import Link from 'next/link';
import { ExternalLink, RotateCcw } from 'lucide-react';
import { useMemo, useSyncExternalStore } from 'react';
import { cn } from '@/lib/cn';
import { getNetwork } from '@/lib/networks';
import { CopyButton } from '@/components/ui/copy-button';

const sections: { title: string; items: { id: string; text: string; href: string }[] }[] = [
  {
    title: 'Security',
    items: [
      { id: 'static', text: 'Static analysis (e.g. Slither) passes with no unresolved high/medium findings', href: '/docs/build/security-best-practices#7-pre-launch-verification-workflow' },
      { id: 'fuzz', text: 'Fuzz / invariant tests cover core accounting (e.g. balances ≤ totalSupply)', href: '/docs/build/security-best-practices#7-pre-launch-verification-workflow' },
      { id: 'audit', text: 'Independent third-party audit completed and findings resolved', href: '/docs/enterprise/audit-readiness' },
      { id: 'access', text: 'Every privileged function is behind Ownable / AccessControl and reviewed', href: '/docs/build/security-best-practices#3-access-control-and-privilege-hygiene' },
      { id: 'reentrancy', text: 'External calls follow checks-effects-interactions or use ReentrancyGuard', href: '/docs/build/security-best-practices#2-reentrancy-and-checks-effects-interactions' },
    ],
  },
  {
    title: 'MST-specific checks',
    items: [
      { id: 'gascap', text: 'No transaction path needs more than 16,777,216 gas (Osaka per-tx cap); batch jobs are chunked', href: '/docs/build/gas-cap-patterns' },
      { id: 'evm', text: 'Compiled with evmVersion "osaka" (solc ≥ 0.8.29) or an older target you have tested', href: '/docs/build/compiler-settings' },
      { id: 'chainid', text: `Deploy scripts assert the chain ID before broadcasting (Mainnet: ${getNetwork('mainnet')?.chainId})`, href: '/docs/production/deploy-to-mainnet' },
      { id: 'fork', text: 'Full flow rehearsed on a Mainnet fork and on the testnet', href: '/docs/build/testing-and-forking' },
    ],
  },
  {
    title: 'Ownership & operations',
    items: [
      { id: 'multisig', text: 'Admin / treasury roles transferred to a multisig (no single EOA owner)', href: '/docs/build/security-best-practices#3-access-control-and-privilege-hygiene' },
      { id: 'upgrade', text: 'If upgradeable: proxy admin secured, storage layout validated, upgrade runbook written', href: '/docs/build/security-best-practices#6-upgradeable-proxies-and-external-calls' },
      { id: 'pause', text: 'Emergency pause tested and the responders know how to trigger it', href: '/docs/production/incident-response' },
      { id: 'secrets', text: 'Deployer keys live in a hardware wallet or secrets manager, never in the repo', href: '/docs/build/security-best-practices#3-access-control-and-privilege-hygiene' },
    ],
  },
  {
    title: 'Launch',
    items: [
      { id: 'verify', text: 'All contracts verified on MSTScan with matching compiler settings', href: '/docs/build/verify-contracts' },
      { id: 'monitor', text: 'Monitoring & alerts live for critical events and failed transactions', href: '/docs/production/monitoring' },
      { id: 'rpc', text: 'Production RPC has a fallback endpoint and request caching', href: '/docs/production/rpc-reliability' },
      { id: 'addresses', text: 'Deployed addresses + ABIs published in your address book / frontend config', href: '/docs/production/deploy-to-mainnet' },
    ],
  },
];

const KEY = 'mst-mainnet-checklist-v1';
const STORAGE_EVENT = 'mst-checklist-storage';
const EMPTY_JSON = '{}';
const total = sections.reduce((n, s) => n + s.items.length, 0);

function subscribeChecklist(cb: () => void) {
  window.addEventListener('storage', cb);
  window.addEventListener(STORAGE_EVENT, cb);
  return () => {
    window.removeEventListener('storage', cb);
    window.removeEventListener(STORAGE_EVENT, cb);
  };
}

function getChecklistSnapshot() {
  try {
    return localStorage.getItem(KEY) ?? EMPTY_JSON;
  } catch {
    return EMPTY_JSON;
  }
}

function getServerChecklistSnapshot() {
  return EMPTY_JSON;
}

export function MainnetChecklist() {
  const raw = useSyncExternalStore(subscribeChecklist, getChecklistSnapshot, getServerChecklistSnapshot);
  const done = useMemo<Record<string, boolean>>(() => {
    try {
      return JSON.parse(raw);
    } catch {
      return {};
    }
  }, [raw]);

  function toggle(id: string) {
    const next = { ...done, [id]: !done[id] };
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
    window.dispatchEvent(new Event(STORAGE_EVENT));
  }

  const count = sections.reduce((n, s) => n + s.items.filter((i) => done[i.id]).length, 0);
  const pct = Math.round((count / total) * 100);

  const markdownSummary = useMemo(() => {
    const body = sections
      .map(
        (s) =>
          `### ${s.title}\n` +
          s.items.map((i) => `- [${done[i.id] ? 'x' : ' '}] ${i.text}`).join('\n'),
      )
      .join('\n\n');
    return `## MST Mainnet Launch Checklist (${count}/${total})\n\n${body}\n`;
  }, [count, done]);

  return (
    <div className="not-prose my-6 overflow-hidden rounded-lg border border-fd-border bg-fd-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-fd-border bg-fd-background px-5 py-3">
        <div>
          <p className="font-display font-semibold">Pre-Mainnet launch checklist</p>
          <p className="text-xs text-fd-muted-foreground">Saved in this browser. Copy Markdown for release PRs.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-sm tabular-nums">
            {count}/{total}
          </span>
          <div className="h-2 w-32 rounded-full bg-fd-muted" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
            <div className={cn('h-2 rounded-full transition-all', pct === 100 ? 'bg-(--color-ok)' : 'bg-fd-primary')} style={{ width: `${pct}%` }} />
          </div>
          <CopyButton
            value={markdownSummary}
            label="Markdown"
            event="Mainnet Checklist: copy markdown"
            showLabel
            className="border-fd-border bg-fd-card px-2 py-1"
          />
          <button
            type="button"
            onClick={() => {
              try {
                localStorage.removeItem(KEY);
              } catch {
                /* ignore */
              }
              window.dispatchEvent(new Event(STORAGE_EVENT));
            }}
            className="inline-flex items-center gap-1 text-xs text-fd-muted-foreground hover:text-fd-foreground"
          >
            <RotateCcw className="size-3" /> Reset
          </button>
        </div>
      </div>
      <div className="grid gap-x-8 gap-y-5 p-5 md:grid-cols-2">
        {sections.map((s) => (
          <fieldset key={s.title}>
            <legend className="eyebrow mb-2">{s.title}</legend>
            <ul className="space-y-1">
              {s.items.map((i) => (
                <li key={i.id} className="flex items-start gap-2 rounded-lg p-1.5 text-sm hover:bg-fd-muted/60">
                  <label className="flex flex-1 cursor-pointer items-start gap-2.5">
                    <input
                      type="checkbox"
                      checked={!!done[i.id]}
                      onChange={() => toggle(i.id)}
                      className="mt-0.5 size-4 accent-(--color-fd-primary)"
                    />
                    <span className={cn(done[i.id] && 'text-fd-muted-foreground line-through')}>{i.text}</span>
                  </label>
                  <Link
                    href={i.href}
                    title="Open guide"
                    className="mt-0.5 shrink-0 text-fd-muted-foreground hover:text-fd-primary"
                  >
                    <ExternalLink className="size-3.5" />
                  </Link>
                </li>
              ))}
            </ul>
          </fieldset>
        ))}
      </div>
    </div>
  );
}
