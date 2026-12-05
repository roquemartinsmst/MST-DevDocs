import { CheckCircle2, Cpu, Inbox, PenLine, Send, Users } from 'lucide-react';

const steps = [
  { icon: PenLine, title: 'Sign', body: 'Wallet builds the tx (chain ID, nonce, gas, to, data) and signs it locally with secp256k1.', where: 'Client' },
  { icon: Send, title: 'Submit', body: 'eth_sendRawTransaction to an RPC node, which validates nonce, balance, gas limit (≤ 16,777,216) and chain ID.', where: 'RPC node' },
  { icon: Inbox, title: 'Mempool', body: 'Valid txs are gossiped peer-to-peer and wait to be picked up by the in-turn validator.', where: 'P2P network' },
  { icon: Users, title: 'Propose', body: 'The in-turn validator of the active set seals a block every 3.0 s (Parlia, round-robin).', where: 'Validator' },
  { icon: Cpu, title: 'Execute', body: 'Every node re-executes the block in the EVM (Osaka rules) and checks the resulting state root.', where: 'All nodes' },
  { icon: CheckCircle2, title: 'Finalize', body: 'Validators attest to the block; on Mainnet the finalized tag trails the head by ~1 block.', where: 'Validator set' },
];

/** "Life of an MST transaction" flow diagram (SRS §4.2). */
export function TxLifecycle() {
  return (
    <figure className="not-prose my-8">
      <ol className="grid gap-px overflow-hidden rounded-2xl border border-fd-border bg-fd-border sm:grid-cols-2 lg:grid-cols-3">
        {steps.map((s, i) => {
          const Icon = s.icon;
          return (
            <li key={s.title} className="relative bg-fd-card p-4">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-fd-muted-foreground">{String(i + 1).padStart(2, '0')}</span>
                <span className="grid size-7 place-items-center rounded-md bg-fd-accent text-fd-primary">
                  <Icon className="size-3.5" />
                </span>
                <span className="font-display font-semibold">{s.title}</span>
                <span className="ml-auto rounded-full border border-fd-border px-2 py-0.5 text-[0.65rem] text-fd-muted-foreground">
                  {s.where}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-fd-muted-foreground">{s.body}</p>
            </li>
          );
        })}
      </ol>
      <figcaption className="mt-2 text-center text-xs text-fd-muted-foreground">
        Life of an MST transaction — from local signature to fast finality.
      </figcaption>
    </figure>
  );
}
