'use client';

import { ChevronDown, Wallet } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { networks } from '@/lib/networks';
import { AddToWalletButton } from '@/components/wallet/add-to-wallet-button';
import { Modal } from '@/components/ui/modal';
import { Badge, statusTone } from '@/components/ui/badge';
import { ConnectAIToolsButton } from './connect-ai-tools';

export function AddNetworkMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-fd-primary px-3 py-1.5 text-sm font-medium text-fd-primary-foreground shadow-sm transition-colors hover:bg-fd-primary/90"
      >
        <Wallet className="size-4" />
        <span className="max-sm:hidden">Add to Wallet</span>
        <ChevronDown className="size-3.5 opacity-80" />
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 rounded-xl border border-fd-border bg-fd-popover p-2 shadow-xl">
          {networks.map((n) => (
            <div key={n.id} className="flex items-center justify-between gap-3 rounded-lg px-2.5 py-2 hover:bg-fd-muted/60">
              <div className="min-w-0">
                <p className="text-sm font-medium">{n.name}</p>
                <Badge tone={n.id === 'coral' ? 'brand' : statusTone(n.status)} className="mt-0.5">
                  {n.status === 'pending' ? 'Pending' : n.statusLabel}
                </Badge>
              </div>
              <AddToWalletButton network={n.id} variant="compact" />
            </div>
          ))}
          <p className="mt-1 border-t border-fd-border px-2.5 pt-2 text-[0.7rem] text-fd-muted-foreground">
            Uses EIP-6963 discovery · adds/switches networks only. No keys, no signatures.
          </p>
        </div>
      )}
    </div>
  );
}

export function FloatingBuddyButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        data-print-hide
        aria-label="Ask Buddy"
        title="Ask Buddy"
        className="group fixed right-5 bottom-5 z-50 flex size-14 items-center justify-center rounded-full border border-white/15 bg-mst-ink p-2.5 shadow-lg shadow-black/25 transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-ring sm:right-6 sm:bottom-6"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/buddy-logo.png"
          alt="Ask Buddy"
          width={575}
          height={338}
          className="h-auto w-full object-contain"
        />
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Buddy AI — coming soon"
        description="A documentation-grounded assistant with source citations on every answer."
      >
        <div className="space-y-3 text-sm">
          <p>
            Buddy will answer questions strictly from the MST documentation and link the exact pages it used. Until it
            ships, you can:
          </p>
          <ul className="list-disc space-y-1 pl-5 text-fd-muted-foreground">
            <li>
              Press <kbd className="rounded border border-fd-border px-1 font-mono text-xs">Ctrl/⌘ K</kbd> to search pages, RPC
              methods and error codes.
            </li>
            <li>Connect your AI IDE to the docs via MCP or /llms.txt (header → Connect AI).</li>
          </ul>
        </div>
      </Modal>
    </>
  );
}

export function HeaderActions() {
  return (
    <div className="flex items-center gap-2">
      <span className="max-md:hidden">
        <ConnectAIToolsButton />
      </span>
      <AddNetworkMenu />
    </div>
  );
}
