'use client';

import { AlertTriangle, Check, ChevronDown, Download, Info, Loader2, Wallet, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { EIP6963ProviderDetail } from 'mipd';
import { cn } from '@/lib/cn';
import { getNetwork, isConnectable } from '@/lib/networks';
import {
  addOrSwitchNetwork,
  isMobile,
  matchWallet,
  mobileDeepLink,
  supportedWallets,
  useWalletProviders,
  type AddResult,
} from '@/lib/wallet';
import { track } from '@/lib/analytics';

type UiState = AddResult['state'] | 'idle' | 'pending';

const messages: Record<Exclude<UiState, 'idle' | 'pending'>, string> = {
  added: 'Network added',
  switched: 'Already added — switched',
  rejected: 'Request dismissed in wallet',
  'not-found': 'No wallet found',
  mismatch: 'Chain ID mismatch',
  error: 'Something went wrong',
};

export function AddToWalletButton({
  network: networkId,
  variant = 'primary',
  className,
  label,
}: {
  network: string;
  variant?: 'primary' | 'outline' | 'compact';
  className?: string;
  label?: string;
}) {
  const network = getNetwork(networkId);
  const providers = useWalletProviders();
  const [state, setState] = useState<UiState>('idle');
  const [detail, setDetail] = useState<string>();
  const [menu, setMenu] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menu) return;
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setMenu(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [menu]);

  if (!network) return null;
  const connectable = isConnectable(network);

  async function run(p: EIP6963ProviderDetail) {
    if (!network) return;
    setMenu(false);
    setState('pending');
    const walletId = matchWallet(p)?.id ?? 'other';
    track('Add to Wallet: attempt', { network: network.id, wallet: walletId });
    const res = await addOrSwitchNetwork(p.provider, network);
    setState(res.state);
    setDetail(
      res.state === 'mismatch'
        ? `Wallet reports ${res.actual}`
        : res.state === 'error'
          ? res.message
          : undefined,
    );
    if (res.state === 'added' || res.state === 'switched')
      track('Add to Wallet: success', { network: network.id, wallet: walletId });
  }

  function onClick() {
    if (!connectable) return;
    if (providers.length === 0) {
      setState('not-found');
      setMenu(true);
      return;
    }
    if (providers.length === 1) return void run(providers[0]);
    setMenu((m) => !m);
  }

  const done = state === 'added' || state === 'switched';
  const text = !connectable
    ? `${network.shortName} — coming soon`
    : state === 'pending'
      ? 'Check your wallet…'
      : done
        ? messages[state]
        : state === 'not-found'
          ? 'Install BridgeKey'
          : (label ?? (variant === 'compact' ? 'Add' : `Add ${network.shortName}`));

  const styles = {
    primary:
      'bg-fd-primary text-fd-primary-foreground hover:bg-fd-primary/90 shadow-sm disabled:bg-fd-muted disabled:text-fd-muted-foreground',
    outline:
      'border border-fd-border bg-fd-background hover:bg-fd-accent hover:text-fd-accent-foreground disabled:text-fd-muted-foreground',
    compact:
      'border border-fd-border bg-fd-background px-2 py-1 text-xs hover:bg-fd-accent hover:text-fd-accent-foreground disabled:text-fd-muted-foreground',
  }[variant];

  const Icon =
    state === 'pending'
      ? Loader2
      : done
        ? Check
        : state === 'not-found'
          ? Download
          : state === 'rejected'
            ? Info
            : state === 'mismatch' || state === 'error'
              ? AlertTriangle
              : Wallet;

  return (
    <div ref={ref} className={cn('relative inline-flex flex-col items-start', className)}>
      <button
        type="button"
        onClick={onClick}
        disabled={!connectable || state === 'pending'}
        aria-haspopup={providers.length > 1 ? 'menu' : undefined}
        aria-expanded={menu}
        className={cn(
          'inline-flex items-center gap-2 whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring disabled:cursor-not-allowed',
          styles,
          done && 'bg-(--color-ok-soft) text-(--color-ok) border-(--color-ok)/30 hover:bg-(--color-ok-soft)',
        )}
      >
        <Icon className={cn('size-4', state === 'pending' && 'animate-spin')} />
        {text}
        {providers.length > 1 && state !== 'pending' && !done && connectable && (
          <ChevronDown className="size-3.5 opacity-70" />
        )}
      </button>

      {(state === 'rejected' || state === 'mismatch' || state === 'error') && (
        <p
          role="status"
          className={cn(
            'mt-1.5 text-xs',
            state === 'rejected' ? 'text-fd-muted-foreground' : 'text-(--color-warn)',
          )}
        >
          {messages[state]}
          {detail ? ` · ${detail}` : ''}
        </p>
      )}

      {menu && (
        <div
          role="menu"
          className="absolute top-full left-0 z-50 mt-2 w-72 rounded-xl border border-fd-border bg-fd-popover p-1.5 text-sm shadow-xl"
        >
          {providers.length > 0 ? (
            <>
              <p className="eyebrow px-2.5 pt-1.5 pb-1">Choose wallet</p>
              {providers.map((p) => (
                <button
                  key={p.info.uuid}
                  role="menuitem"
                  type="button"
                  onClick={() => run(p)}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left hover:bg-fd-accent"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.info.icon} alt="" className="size-5 rounded" />
                  {p.info.name}
                </button>
              ))}
            </>
          ) : (
            <>
              <div className="flex items-start justify-between gap-2 px-2.5 pt-1.5 pb-2">
                <p className="text-fd-muted-foreground text-xs leading-relaxed">
                  No EIP-6963 browser wallet detected.{' '}
                  {isMobile() ? 'Install BridgeKey on your phone:' : 'Install BridgeKey, then reload:'}
                </p>
                <button type="button" aria-label="Close" onClick={() => setMenu(false)}>
                  <X className="size-3.5 text-fd-muted-foreground" />
                </button>
              </div>
              {supportedWallets
                .filter((w) => w.id === 'bridgekey')
                .map((w) => {
                const deep = isMobile() ? mobileDeepLink(w) : null;
                const href =
                  deep ?? (isMobile() && 'installMobile' in w && w.installMobile ? w.installMobile : w.install);
                return (
                  <a
                    key={w.id}
                    href={href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="flex items-center justify-between rounded-lg px-2.5 py-2 hover:bg-fd-accent"
                  >
                    <span>{deep ? `Open in ${w.name}` : `Install ${w.name}`}</span>
                    <Download className="size-3.5 text-fd-muted-foreground" />
                  </a>
                );
              })}
            </>
          )}
          <p className="border-t border-fd-border mt-1 px-2.5 pt-2 pb-1 text-[0.7rem] text-fd-muted-foreground">
            Adds or switches the network only. Never asks for keys or signatures.
          </p>
        </div>
      )}
    </div>
  );
}
