import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Gauge,
  Megaphone,
  Rocket,
  ShieldCheck,
  Terminal,
  Zap,
} from 'lucide-react';
import { getNetwork } from '@/lib/networks';
import updates from '../../../config/updates.json';
import { CopyButton } from '@/components/ui/copy-button';
import { Badge } from '@/components/ui/badge';
import { AddToWalletButton } from '@/components/wallet/add-to-wallet-button';
import { LiveBlock } from '@/components/network/live-block';
import { Pending } from '@/components/network/pending';
import { RoleRouter } from '@/components/page/role-router';
import { external } from '@/lib/shared';

function Hero() {
  const main = getNetwork('mainnet')!;
  return (
    <section className="relative overflow-hidden border-b border-fd-border">
      <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top_left,black_20%,transparent_70%)]" />
      <div className="relative mx-auto grid max-w-(--fd-layout-width) gap-10 px-4 py-12 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-14 lg:px-12 lg:py-16 xl:gap-20 xl:px-16 2xl:px-20">
        <div className="min-w-0">
          <p className="eyebrow mb-5 inline-flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/mst-mark.svg" alt="" className="size-4" />
            MST Blockchain Developer Portal
          </p>
          <h1 className="font-display text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.6rem]">
            Build on <span className="text-fd-primary">MST</span>
            <br />
            Blockchain.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-fd-muted-foreground">
            An EVM-compatible Layer 1 with <strong className="text-fd-foreground">3.0 s blocks</strong>, fast finality,
            1-gwei fees and the <strong className="text-fd-foreground">Osaka</strong> EVM. Bring your Solidity, Hardhat,
            Foundry and viem code unchanged.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/docs/start-here"
              className="inline-flex items-center gap-2 rounded-lg bg-fd-primary px-4 py-2.5 text-sm font-medium text-fd-primary-foreground shadow-sm transition-colors hover:bg-fd-primary/90"
            >
              <Rocket className="size-4" /> Start in 5 minutes
            </Link>
            <Link
              href="/docs/start-here/updates"
              className="inline-flex items-center gap-2 rounded-lg border border-fd-border bg-fd-background px-4 py-2.5 text-sm font-medium transition-colors hover:bg-fd-accent hover:text-fd-accent-foreground"
            >
              <Megaphone className="size-4" /> Developer updates
            </Link>
          </div>
          <dl className="mt-10 grid max-w-2xl grid-cols-3 gap-4 border-t border-fd-border pt-6">
            {[
              ['Block time', '3.0 s', Zap],
              ['Finality', '~1 block', ShieldCheck],
              ['Gas price', '1 gwei', Gauge],
            ].map(([k, v, Icon]) => {
              const I = Icon as typeof Zap;
              return (
                <div key={k as string}>
                  <dt className="flex items-center gap-1.5 text-xs text-fd-muted-foreground">
                    <I className="size-3.5" /> {k as string}
                  </dt>
                  <dd className="mt-1 font-display text-xl font-semibold">{v as string}</dd>
                </div>
              );
            })}
          </dl>
        </div>

        {/* Terminal card */}
        <div className="min-w-0">
          <div className="overflow-hidden rounded-2xl border border-fd-border bg-fd-card shadow-lg shadow-black/5">
            <div className="flex items-center gap-2 border-b border-fd-border bg-fd-background px-4 py-2.5">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs text-fd-muted-foreground">
                <Terminal className="size-3.5" /> Quick workflow
              </span>
              <LiveBlock network="mainnet" className="ml-auto text-xs text-fd-muted-foreground" />
            </div>
            <pre className="overflow-x-auto p-5 font-mono text-[0.8rem] leading-7">
              <code>
                <span className="text-fd-muted-foreground"># 1 · scaffold a full-stack dApp</span>
                {'\n'}
                <span className="text-fd-primary">$</span> npx create-mst-app my-app --template token
                {'\n\n'}
                <span className="text-fd-muted-foreground"># 2 · confirm you are on MST Mainnet</span>
                {'\n'}
                <span className="text-fd-primary">$</span> cast chain-id --rpc-url {main.rpc.http[0]?.url}
                {'\n'}
                <span className="text-(--color-ok)">{main.chainId}</span>
                {'\n\n'}
                <span className="text-fd-muted-foreground"># 3 · deploy &amp; verify on MSTScan</span>
                {'\n'}
                <span className="text-fd-primary">$</span> forge create src/Token.sol:Token --rpc-url {main.rpc.http[0]?.url} \{'\n'}
                {'    '}--verify --verifier blockscout --verifier-url {main.explorer?.apiUrl}/ --broadcast
                {'\n'}
                <span className="text-(--color-ok)">✓ Deployed &amp; verified</span>
              </code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}

function NetworkTile({ id }: { id: string }) {
  const n = getNetwork(id)!;
  const rpc = n.rpc.http[0]?.url;
  return (
    <div className="flex min-w-0 flex-col rounded-2xl border border-fd-border bg-fd-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-semibold">{n.name}</h3>
          <p className="mt-0.5 text-sm text-fd-muted-foreground">{n.purpose}</p>
        </div>
        <LiveBlock network={n.id} className="shrink-0 text-xs text-fd-muted-foreground" />
      </div>
      <dl className="mt-4 space-y-2 text-sm">
        <div className="flex items-center justify-between gap-3 rounded-lg bg-fd-muted/60 px-3 py-2">
          <dt className="text-xs text-fd-muted-foreground">Chain ID</dt>
          <dd className="flex items-center gap-1 font-mono text-[0.82rem]">
            {n.chainId == null ? <Pending text="Pending" /> : (
              <>
                {n.chainId}
                <CopyButton value={String(n.chainId)} label={`${n.name} chain ID`} event="Copy network value" />
              </>
            )}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3 rounded-lg bg-fd-muted/60 px-3 py-2">
          <dt className="text-xs text-fd-muted-foreground">RPC</dt>
          <dd className="flex min-w-0 items-center gap-1 font-mono text-[0.82rem]">
            {rpc ? (
              <>
                <span className="truncate">{rpc.replace('https://', '')}</span>
                <CopyButton value={rpc} label={`${n.name} RPC`} event="Copy network value" />
              </>
            ) : (
              <Pending text="Pending" />
            )}
          </dd>
        </div>
      </dl>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <AddToWalletButton network={n.id} variant={n.kind === 'mainnet' ? 'primary' : 'outline'} />
        <Link href={`/docs/start-here/networks#network-${n.id}`} className="ml-auto text-sm text-fd-muted-foreground hover:text-fd-primary">
          All parameters →
        </Link>
      </div>
    </div>
  );
}

function Section({ eyebrow, title, desc, children, action }: { eyebrow: string; title: string; desc?: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <section className="mx-auto max-w-(--fd-layout-width) px-4 py-12 sm:px-8 lg:px-12 xl:px-16 2xl:px-20">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-2">{eyebrow}</p>
          <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h2>
          {desc && <p className="mt-2 max-w-3xl text-fd-muted-foreground">{desc}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

const quickstarts = [
  { title: 'Hardhat', desc: 'JavaScript toolchain, scripts and the verify plugin.', href: '/docs/start-here/quickstart-hardhat', cmd: 'npx hardhat init' },
  { title: 'Foundry', desc: 'forge, cast and Solidity-native scripts.', href: '/docs/start-here/quickstart-foundry', cmd: 'forge init mst-counter' },
  { title: 'Remix', desc: 'Browser IDE with MetaMask or BridgeKey. Nothing to install.', href: '/docs/start-here/quickstart-remix', cmd: 'remix.ethereum.org' },
];

export default function HomePage() {
  return (
    <div className="flex-1 overflow-x-clip">
      <Hero />

      <Section
        eyebrow="Connect"
        title="Pick a network, start building"
        desc="Copy a chain ID or RPC, or add the network to MetaMask or BridgeKey in one click. Never asks for keys or signatures."
      >
        <div className="grid gap-4 md:grid-cols-2 lg:gap-6">
          <NetworkTile id="mainnet" />
          <NetworkTile id="coral" />
        </div>
      </Section>

      <div className="border-y border-fd-border bg-fd-muted/40">
        <Section
          eyebrow="Quickstarts"
          title="Deployed and verified in under 15 minutes"
          action={
            <Link href="/docs/build/create-mst-app" className="inline-flex items-center gap-1 text-sm font-medium text-fd-primary hover:underline">
              Or scaffold a full-stack dApp <ArrowRight className="size-3.5" />
            </Link>
          }
        >
          <div className="grid gap-4 md:grid-cols-3 lg:gap-6">
            {quickstarts.map((q) => (
              <Link
                key={q.title}
                href={q.href}
                className="group flex flex-col rounded-2xl border border-fd-border bg-fd-card p-5 transition-all hover:-translate-y-0.5 hover:border-fd-primary/40 hover:shadow-lg hover:shadow-black/5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-xl font-semibold">{q.title}</h3>
                  <ArrowUpRight className="size-4 text-fd-muted-foreground transition-colors group-hover:text-fd-primary" />
                </div>
                <p className="mt-1.5 text-sm text-fd-muted-foreground">{q.desc}</p>
                <code className="mt-5 rounded-md border border-fd-border bg-fd-background px-2.5 py-1.5 font-mono text-xs">
                  {q.cmd}
                </code>
              </Link>
            ))}
          </div>
        </Section>
      </div>

      <Section eyebrow="Browse by goal" title="What are you building?">
        <RoleRouter />
      </Section>

      <div className="border-t border-fd-border bg-fd-muted/30">
        <Section
          eyebrow="What's new"
          title="Latest developer updates"
          action={
            <div className="flex flex-wrap items-center gap-4 text-sm font-medium">
              <Link href="/docs/start-here/updates" className="inline-flex items-center gap-1 text-fd-primary hover:underline">
                All developer updates <ArrowRight className="size-3.5" />
              </Link>
              <Link href="/docs/start-here/changelog" className="inline-flex items-center gap-1 text-fd-muted-foreground hover:text-fd-foreground">
                Network changelog <ArrowRight className="size-3.5" />
              </Link>
            </div>
          }
        >
          <div className="grid gap-4 md:grid-cols-3 lg:gap-6">
            {updates.entries.slice(0, 3).map((u) => (
              <Link
                key={u.id}
                href={`/docs/start-here/updates#${u.id}`}
                className="group flex flex-col rounded-2xl border border-fd-border bg-fd-card p-5 transition-all hover:-translate-y-0.5 hover:border-fd-primary/40 hover:shadow-lg hover:shadow-black/5"
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={u.category === 'network' ? 'ok' : u.category === 'sdk' ? 'brand' : 'info'}>
                    {u.tag}
                  </Badge>
                  <time className="font-mono text-xs text-fd-muted-foreground">{u.date}</time>
                </div>
                <h3 className="mt-3 font-display text-lg font-semibold group-hover:text-fd-primary">{u.title}</h3>
                <p className="mt-1.5 line-clamp-3 text-sm text-fd-muted-foreground">{u.summary}</p>
              </Link>
            ))}
          </div>
        </Section>
      </div>

      <footer className="border-t border-fd-border">
        <div className="mx-auto grid max-w-(--fd-layout-width) gap-8 px-4 py-10 text-sm sm:px-8 md:grid-cols-4 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:gap-12 lg:px-12 xl:px-16 2xl:px-20">
          <div>
            <p className="font-display font-semibold">MST Blockchain</p>
            <p className="mt-2 text-fd-muted-foreground">Enterprise-ready, EVM-compatible Layer 1 by Masterstroke Technosoft.</p>
          </div>
          {[
            ['Build', [['Start here', '/docs/start-here'], ['Network settings', '/docs/start-here/networks'], ['JSON-RPC', '/docs/reference/json-rpc'], ['Troubleshooting', '/docs/build/troubleshooting']]],
            ['Ecosystem', [['mstblockchain.com', external.website], ['Ecosystem projects', external.ecosystem], ['BridgeKey wallet', external.bridgekey], ['Validator portal', external.validatorPortal]]],
            ['Resources', [['MSTScan', getNetwork('mainnet')!.explorer!.url], ['White paper', '/docs/understand/whitepaper'], ['Developer updates', '/docs/start-here/updates'], ['Network changelog', '/docs/start-here/changelog'], ['llms.txt', '/llms.txt'], ['Telegram', external.telegram]]],
          ].map(([title, links]) => (
            <div key={title as string}>
              <p className="eyebrow mb-3">{title as string}</p>
              <ul className="space-y-2">
                {(links as string[][]).map(([l, h]) => (
                  <li key={l}>
                    <a href={h} className="text-fd-muted-foreground hover:text-fd-foreground">{l}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-fd-border px-4 py-4 text-center text-xs text-fd-muted-foreground">
          Non-custodial by design. This portal never asks for private keys, seed phrases or signatures.
        </div>
      </footer>
    </div>
  );
}
