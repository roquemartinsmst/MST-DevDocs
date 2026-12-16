import { ArrowDown, KeyRound, Lock, ShieldCheck, Wallet } from 'lucide-react';
import { cn } from '@/lib/cn';

type DerivationStep = {
  num: string;
  label: string;
  size: string;
  summary: string;
  example?: string;
  visibility: string;
  icon: typeof KeyRound;
  accent?: boolean;
  transformAfter?: string;
};

const steps: DerivationStep[] = [
  {
    num: '01',
    label: 'Private key',
    size: '256 bits · 64 hex chars',
    visibility: 'Keep secret',
    summary: 'Randomly generated secret scalar used by your wallet or keystore to sign transactions and messages.',
    icon: Lock,
    transformAfter: 'secp256k1 elliptic-curve multiplication',
  },
  {
    num: '02',
    label: 'Public key',
    size: '64 bytes · uncompressed (x, y)',
    visibility: 'Derived point',
    summary: 'Point on the secp256k1 curve derived deterministically from the private key.',
    icon: ShieldCheck,
    transformAfter: 'keccak256(publicKey) → take last 20 bytes',
  },
  {
    num: '03',
    label: 'Account address',
    size: '20 bytes · 0x + 40 hex chars',
    visibility: 'Public on-chain',
    summary: 'Your public MST Chain and EVM identifier used to receive MSTC, hold tokens, and verify signatures.',
    example: '0x5e97870f263700f46aa00d967821199b9bc5a120',
    icon: Wallet,
    accent: true,
  },
];

/** Visual key-to-address derivation pipeline for Accounts & keys. */
export function KeyToAddress() {
  return (
    <figure className="not-prose my-6 overflow-hidden rounded-lg border border-fd-border bg-fd-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-fd-border bg-fd-background px-4 py-2.5">
        <span className="font-mono text-xs font-medium text-fd-muted-foreground">Key derivation</span>
        <span className="font-mono text-[11px] text-fd-muted-foreground">One-way · secp256k1 + keccak256</span>
      </div>

      <div className="p-4">
        {steps.map((step) => {
          const Icon = step.icon;
          return (
            <div key={step.num}>
              <div
                className={cn(
                  'rounded-lg p-3.5',
                  step.accent
                    ? 'border border-fd-border border-l-2 border-l-fd-primary bg-fd-background'
                    : 'border border-fd-border bg-fd-background',
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-fd-muted-foreground">{step.num}</span>
                    <Icon className="size-3.5 text-fd-primary" aria-hidden="true" />
                    <span className="font-display text-sm font-semibold text-fd-foreground">{step.label}</span>
                  </div>
                  <div className="flex items-center gap-3 font-mono text-[11px] text-fd-muted-foreground">
                    <span>{step.size}</span>
                    <span aria-hidden="true">·</span>
                    <span className={step.num === '01' ? 'font-medium text-fd-primary' : ''}>{step.visibility}</span>
                  </div>
                </div>

                <p className="mt-1.5 text-xs leading-relaxed text-fd-muted-foreground">{step.summary}</p>

                {step.example && (
                  <p className="mt-2 inline-block max-w-full overflow-x-auto rounded border border-fd-border bg-fd-muted/60 px-2 py-1 font-mono text-xs text-fd-foreground">
                    {step.example}
                  </p>
                )}
              </div>

              {step.transformAfter && (
                <div className="flex items-center gap-2 py-2 pl-4 text-fd-muted-foreground">
                  <ArrowDown className="size-3.5 shrink-0 text-fd-primary" aria-hidden="true" />
                  <span className="font-mono text-[11px]">{step.transformAfter}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <figcaption className="border-t border-fd-border px-4 py-2 text-xs text-fd-muted-foreground">
        Derivation is strictly one-way: an address or public key cannot be reversed back to its private key.
      </figcaption>
    </figure>
  );
}
