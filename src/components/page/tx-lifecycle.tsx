import { ArrowDown, ArrowRight, CheckCircle2, Cpu, Inbox, PenLine, Send, Users } from 'lucide-react';
import { cn } from '@/lib/cn';

type LifecycleStep = {
  num: string;
  title: string;
  actor: string;
  body: string;
  icon: typeof PenLine;
  onChain: boolean;
};

type LifecyclePhase = {
  heading: string;
  steps: LifecycleStep[];
};

const phases: LifecyclePhase[] = [
  {
    heading: '1. Sign & Submit',
    steps: [
      {
        num: '01',
        title: 'Sign',
        actor: 'Client wallet',
        body: 'Wallet builds the transaction (chain ID, nonce, gas, to, data) and signs locally with secp256k1.',
        icon: PenLine,
        onChain: false,
      },
      {
        num: '02',
        title: 'Submit',
        actor: 'RPC node',
        body: 'eth_sendRawTransaction validates signature, nonce, balance, gas limit (≤ 16,777,216), and chain ID.',
        icon: Send,
        onChain: false,
      },
    ],
  },
  {
    heading: '2. Gossip & Propose',
    steps: [
      {
        num: '03',
        title: 'Mempool',
        actor: 'P2P network',
        body: 'Valid transactions gossip peer-to-peer and wait to be picked up by the in-turn validator.',
        icon: Inbox,
        onChain: false,
      },
      {
        num: '04',
        title: 'Propose',
        actor: 'Active validator node',
        body: 'The in-turn validator node seals a block every 3.0 s under Parlia round-robin consensus.',
        icon: Users,
        onChain: true,
      },
    ],
  },
  {
    heading: '3. Execute & Finalize',
    steps: [
      {
        num: '05',
        title: 'Execute',
        actor: 'All full nodes',
        body: 'Every node re-executes the block in the Osaka EVM and verifies the resulting stateRoot.',
        icon: Cpu,
        onChain: true,
      },
      {
        num: '06',
        title: 'Finalize',
        actor: 'Validator set',
        body: 'Validator nodes attest to the block; on Mainnet the finalized tag trails head by ~1 block.',
        icon: CheckCircle2,
        onChain: true,
      },
    ],
  },
];

/** "Life of an MST transaction" flow diagram. */
export function TxLifecycle() {
  return (
    <figure className="not-prose my-8 overflow-hidden rounded-lg border border-fd-border bg-fd-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-fd-border bg-fd-background px-4 py-2.5">
        <span className="font-mono text-xs font-medium text-fd-muted-foreground">Transaction lifecycle</span>
        <div className="flex items-center gap-4 font-mono text-[11px] text-fd-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-[2px] border border-dashed border-fd-muted-foreground" aria-hidden="true" />
            Client &amp; P2P
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-0.5 bg-fd-primary" aria-hidden="true" />
            Consensus &amp; EVM
          </span>
        </div>
      </div>

      <div className="grid gap-3 p-4 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1fr)] lg:items-stretch">
        {phases.map((phase, phaseIndex) => (
          <div key={phase.heading} className="contents">
            <div className="flex flex-col rounded-lg border border-fd-border bg-fd-background p-3.5">
              <p className="eyebrow mb-2.5">{phase.heading}</p>
              <div className="flex flex-1 flex-col justify-between gap-2">
                {phase.steps.map((step, stepIndex) => {
                  const Icon = step.icon;
                  return (
                    <div key={step.num}>
                      <div
                        className={cn(
                          'rounded-lg p-3',
                          step.onChain
                            ? 'border border-fd-border border-l-2 border-l-fd-primary bg-fd-card'
                            : 'border border-dashed border-fd-border bg-fd-background',
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs text-fd-muted-foreground">{step.num}</span>
                            <Icon className="size-3.5 text-fd-primary" aria-hidden="true" />
                            <span className="font-display text-sm font-semibold text-fd-foreground">{step.title}</span>
                          </div>
                          <span className="font-mono text-[11px] text-fd-muted-foreground">{step.actor}</span>
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-fd-muted-foreground">{step.body}</p>
                      </div>
                      {stepIndex < phase.steps.length - 1 && (
                        <div className="flex justify-center py-1 text-fd-muted-foreground" aria-hidden="true">
                          <ArrowDown className="size-3.5" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {phaseIndex < phases.length - 1 && (
              <div className="flex items-center justify-center text-fd-muted-foreground" aria-hidden="true">
                <ArrowRight className="hidden size-4 lg:block" />
                <ArrowDown className="size-4 lg:hidden" />
              </div>
            )}
          </div>
        ))}
      </div>

      <figcaption className="border-t border-fd-border px-4 py-2 text-xs text-fd-muted-foreground">
        Life of an MST transaction, from local signature to fast finality.
      </figcaption>
    </figure>
  );
}
