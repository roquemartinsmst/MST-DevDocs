import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  CirclePlay,
  Code2,
  Droplets,
  ExternalLink,
  Terminal,
} from 'lucide-react';
import { getNetwork } from '@/lib/networks';
import updates from '../../../config/updates.json';
import { CopyButton } from '@/components/ui/copy-button';
import { AddToWalletButton } from '@/components/wallet/add-to-wallet-button';
import { LiveBlock } from '@/components/network/live-block';
import { Pending } from '@/components/network/pending';
import { RoleRouter } from '@/components/page/role-router';
import { external } from '@/lib/shared';

function Hero() {
  const installCmd = 'npm i @mstblockchain/mst-vibe-kit';
  const createCmd = 'npx create-mst-app my-app';

  return (
    <section className="relative flex min-h-[calc(100svh-3.5rem)] items-center overflow-hidden border-b border-fd-border bg-hero-glow">
      <div className="pointer-events-none absolute inset-0 bg-grid bg-grid-fade opacity-60" aria-hidden />

      <div className="relative mx-auto grid w-full max-w-(--fd-layout-width) gap-10 px-4 py-12 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-14 lg:px-12 xl:px-16">
        <div className="min-w-0">
          <p className="mb-3 text-sm font-medium text-fd-primary">MST Chain Developer Portal</p>
          <h1 className="text-3xl font-semibold leading-[1.15] tracking-tight text-fd-foreground sm:text-5xl">
            Build on MST Chain
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-fd-muted-foreground sm:text-[1.0625rem]">
            Everything you need to write, test, and ship EVM smart contracts and decentralized applications on MST Chain
            using standard Solidity, Hardhat, Foundry, and viem workflows.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/docs/start-here"
              className="inline-flex items-center gap-2 rounded-lg bg-fd-primary px-4.5 py-2.5 text-sm font-medium text-fd-primary-foreground transition-colors hover:bg-fd-primary/90"
            >
              Get started <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/docs/start-here/updates"
              className="inline-flex items-center gap-2 rounded-lg border border-fd-border bg-fd-background px-4 py-2.5 text-sm font-medium transition-colors hover:border-fd-primary/40 hover:bg-fd-card"
            >
              Developer updates
            </Link>
            <Link
              href="/docs/start-here/networks"
              className="inline-flex items-center gap-1 px-2 py-2 text-sm font-medium text-fd-muted-foreground transition-colors hover:text-fd-foreground"
            >
              Network settings <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>

        {/* create-mst-app terminal */}
        <div className="min-w-0 w-full">
          <div className="overflow-hidden rounded-xl border border-fd-border bg-fd-card shadow-sm">
            <div className="flex items-center gap-2 border-b border-fd-border bg-fd-background px-5 py-3">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs text-fd-muted-foreground">
                <Terminal className="size-3.5 text-fd-primary" aria-hidden />
                create-mst-app
              </span>
              <LiveBlock network="mainnet" className="ml-auto text-xs text-fd-muted-foreground" />
            </div>

            <div className="divide-y divide-fd-border font-mono text-[0.82rem]">
              <div className="p-5">
                <p className="text-xs text-fd-muted-foreground"># 1. Install the MST Vibe Kit CLI</p>
                <div className="mt-2 flex items-center justify-between gap-3">
                  <code className="overflow-x-auto whitespace-nowrap text-fd-foreground">
                    <span className="text-fd-primary">$</span> {installCmd}
                  </code>
                  <CopyButton value={installCmd} label="install command" />
                </div>
              </div>

              <div className="p-5">
                <p className="text-xs text-fd-muted-foreground"># 2. Create your MST app</p>
                <div className="mt-2 flex items-center justify-between gap-3">
                  <code className="overflow-x-auto whitespace-nowrap text-fd-foreground">
                    <span className="text-fd-primary">$</span> {createCmd}
                  </code>
                  <CopyButton value={createCmd} label="create-mst-app command" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function NetworkTile({ id }: { id: string }) {
  const n = getNetwork(id)!;
  const rpc = n.rpc.http[0]?.url;
  const ws = n.rpc.ws[0]?.url;
  const isMainnet = n.kind === 'mainnet';

  return (
    <div className="flex min-w-0 flex-col rounded-lg border border-fd-border bg-fd-card p-6">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-lg font-semibold">{n.name}</h3>
        <LiveBlock network={n.id} className="shrink-0 text-xs text-fd-muted-foreground" />
      </div>

      <dl className="mt-4 divide-y divide-fd-border border-y border-fd-border text-sm">
        <div className="flex items-center justify-between gap-4 py-2.5">
          <dt className="text-fd-muted-foreground">Chain ID</dt>
          <dd className="flex items-center gap-1.5 font-mono">
            {n.chainId == null ? (
              <Pending text="Pending" />
            ) : (
              <>
                {n.chainId}
                <CopyButton value={String(n.chainId)} label={`${n.name} chain ID`} event="Copy network value" />
              </>
            )}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-4 py-2.5">
          <dt className="shrink-0 text-fd-muted-foreground">RPC</dt>
          <dd className="flex min-w-0 items-center gap-1.5 font-mono text-[0.82rem]">
            {rpc ? (
              <>
                <span className="truncate">{rpc}</span>
                <CopyButton value={rpc} label={`${n.name} RPC`} event="Copy network value" />
              </>
            ) : (
              <Pending text="Pending" />
            )}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-4 py-2.5">
          <dt className="shrink-0 text-fd-muted-foreground">WebSocket</dt>
          <dd className="flex min-w-0 items-center gap-1.5 font-mono text-[0.82rem]">
            {ws ? (
              <>
                <span className="truncate">{ws}</span>
                <CopyButton value={ws} label={`${n.name} WebSocket`} event="Copy network value" />
              </>
            ) : (
              <span className="text-fd-muted-foreground">Not available</span>
            )}
          </dd>
        </div>

        {n.explorer && (
          <div className="flex items-center justify-between gap-4 py-2.5">
            <dt className="shrink-0 text-fd-muted-foreground">Explorer</dt>
            <dd className="flex min-w-0 items-center gap-1.5 font-mono text-[0.82rem]">
              <a
                href={n.explorer.url}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex min-w-0 items-center gap-1 truncate text-fd-primary hover:underline"
              >
                <span className="truncate">{n.explorer.url.replace('https://', '')}</span>
                <ExternalLink className="size-3 shrink-0" aria-hidden />
              </a>
            </dd>
          </div>
        )}

        <div className="flex items-center justify-between gap-4 py-2.5">
          <dt className="shrink-0 text-fd-muted-foreground">EVM and gas cap</dt>
          <dd className="font-mono text-[0.82rem]">
            {n.solidity.evmVersion}, {n.txGasCap ? `${n.txGasCap.toLocaleString('en-US')} gas` : 'none'}
          </dd>
        </div>
      </dl>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <AddToWalletButton network={n.id} variant={isMainnet ? 'primary' : 'outline'} />
        {n.faucet && (
          <Link
            href="/docs/start-here/faucet"
            className="inline-flex items-center gap-1.5 rounded-md border border-fd-border px-3 py-2 text-xs font-medium transition-colors hover:border-fd-primary/40 hover:text-fd-primary"
          >
            <Droplets className="size-3.5 text-fd-primary" aria-hidden />
            Get {n.faucet.dripAmount}
          </Link>
        )}
        <Link
          href={`/docs/start-here/networks#network-${n.id}`}
          className="ml-auto inline-flex items-center gap-1 text-sm font-medium text-fd-muted-foreground hover:text-fd-primary"
        >
          All parameters <ArrowRight className="size-3.5" aria-hidden />
        </Link>
      </div>
    </div>
  );
}

function Section({
  eyebrow,
  title,
  desc,
  children,
  action,
}: {
  eyebrow: string;
  title: string;
  desc?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <section className="mx-auto w-full max-w-(--fd-layout-width) px-4 py-10 sm:px-8 lg:px-12 lg:py-12 xl:px-16">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1.5 text-sm font-medium text-fd-primary">{eyebrow}</p>
          <h2 className="text-xl font-semibold tracking-tight text-fd-foreground sm:text-2xl">{title}</h2>
          {desc && <p className="mt-2 max-w-2xl text-sm leading-relaxed text-fd-muted-foreground sm:text-base">{desc}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

const quickstarts = [
  {
    title: 'Hardhat',
    desc: 'JavaScript/TypeScript workflow, deploy scripts, and MSTScan Blockscout verification.',
    href: '/docs/start-here/quickstart-hardhat',
    cmd: 'npx hardhat init',
  },
  {
    title: 'Foundry',
    desc: 'Fast Solidity tests, forge script broadcasts, cast CLI calls, and Mainnet forks.',
    href: '/docs/start-here/quickstart-foundry',
    cmd: 'forge init mst-counter',
  },
  {
    title: 'Remix IDE',
    desc: 'Compile and deploy straight from your browser with BridgeKey or MetaMask.',
    href: '/docs/start-here/quickstart-remix',
    cmd: 'remix.ethereum.org',
  },
];

const starterTracks = [
  { label: 'create-mst-app', detail: '8 full-stack monorepo templates', href: '/docs/build/create-mst-app' },
  { label: 'MEP-20 tokens', detail: 'ERC-20 mint, burn and permit', href: '/docs/build/deploy-a-token' },
  { label: 'NFTs and ERC-1155', detail: 'Collections, batches and royalties', href: '/docs/build/deploy-an-nft' },
  { label: 'ERC-4626 vaults', detail: 'Yield and RWA shares safely', href: '/docs/build/erc4626-vaults' },
];

const toolkit = [
  {
    title: 'Solidity Playground',
    desc: 'Compile 0.8.31 Osaka contracts in your browser, inspect ABI and bytecode, and simulate via eth_simulateV1.',
    href: '/docs/tools/solidity-playground',
    icon: Code2,
  },
  {
    title: 'RPC Playground',
    desc: 'Run live JSON-RPC calls against Mainnet, Coral, and Legacy endpoints from your browser.',
    href: '/docs/tools/rpc-playground',
    icon: CirclePlay,
  },
  {
    title: 'AI and MCP Tools',
    desc: 'Connect Cursor, Claude Code, VS Code, or Windsurf via MCP, /llms.txt, and mst.cursorrules.',
    href: '/docs/tools/ai-tools',
    icon: Bot,
  },
];

export default function HomePage() {
  const mainnet = getNetwork('mainnet')!;

  return (
    <div className="flex-1 overflow-x-clip">
      <Hero />

      {/* Networks */}
      <Section
        eyebrow="Connect"
        title="Pick a network, start building"
        desc="Copy a chain ID or RPC endpoint, get test tMSTC on Coral, or configure BridgeKey and MetaMask in one click."
        action={
          <Link
            href="/docs/start-here/networks"
            className="inline-flex items-center gap-1 text-sm font-medium text-fd-primary hover:underline"
          >
            View all 3 networks <ArrowRight className="size-3.5" />
          </Link>
        }
      >
        <div className="grid gap-5 lg:grid-cols-2 lg:gap-6">
          <NetworkTile id="mainnet" />
          <NetworkTile id="coral" />
        </div>

        <p className="mt-4 text-sm text-fd-muted-foreground">
          Looking for Legacy Testnet (Chain ID{' '}
          <code className="font-mono text-xs text-fd-foreground">{getNetwork('legacy')?.chainId}</code>)?{' '}
          <Link href="/docs/start-here/networks#network-legacy" className="font-medium text-fd-primary hover:underline">
            View Legacy parameters
          </Link>
          .
        </p>
      </Section>

      {/* Developer Toolkit band */}
      <div className="border-y border-fd-border bg-surface-gradient">
        <Section
          eyebrow="Developer toolkit"
          title="Interactive utilities built into the docs"
          desc="Compile contracts, test RPC calls, and inspect fork capabilities directly in your browser."
        >
          <div className="grid gap-4 md:grid-cols-3 lg:gap-6">
            {toolkit.map((tool) => {
              const Icon = tool.icon;
              return (
                <Link
                  key={tool.title}
                  href={tool.href}
                  className="group flex flex-col rounded-lg border border-fd-border bg-fd-card p-5 transition-colors hover:border-fd-primary/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Icon className="size-4 text-fd-primary" aria-hidden />
                      <h3 className="text-base font-semibold group-hover:text-fd-primary">{tool.title}</h3>
                    </div>
                    <ArrowUpRight className="size-4 shrink-0 text-fd-muted-foreground transition-colors group-hover:text-fd-primary" />
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-fd-muted-foreground">{tool.desc}</p>
                </Link>
              );
            })}
          </div>
        </Section>
      </div>

      {/* Quickstarts and starter tracks */}
      <Section
        eyebrow="Quickstarts"
        title="Deployed and verified in under 15 minutes"
        desc="Choose your toolchain, deploy to Coral Testnet, and verify source code automatically on MSTScan."
        action={
          <Link
            href="/docs/build/create-mst-app"
            className="inline-flex items-center gap-1 text-sm font-medium text-fd-primary hover:underline"
          >
            Scaffold full-stack dApp <ArrowRight className="size-3.5" />
          </Link>
        }
      >
        <div className="grid gap-4 md:grid-cols-3 lg:gap-6">
          {quickstarts.map((q) => (
            <Link
              key={q.title}
              href={q.href}
              className="group flex flex-col rounded-lg border border-fd-border bg-fd-card p-5 transition-colors hover:border-fd-primary/40"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-semibold group-hover:text-fd-primary">{q.title}</h3>
                <ArrowUpRight className="size-4 text-fd-muted-foreground transition-colors group-hover:text-fd-primary" />
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-fd-muted-foreground">{q.desc}</p>
              <code className="mt-5 rounded-md border border-fd-border bg-fd-muted/45 px-3 py-2 font-mono text-xs text-fd-foreground">
                $ {q.cmd}
              </code>
            </Link>
          ))}
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {starterTracks.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              className="group flex items-center justify-between rounded-lg border border-fd-border bg-fd-card px-4 py-3 transition-colors hover:border-fd-primary/40"
            >
              <div>
                <p className="text-sm font-semibold group-hover:text-fd-primary">{t.label}</p>
                <p className="text-xs text-fd-muted-foreground">{t.detail}</p>
              </div>
              <ArrowRight className="size-3.5 shrink-0 text-fd-muted-foreground transition-colors group-hover:text-fd-primary" />
            </Link>
          ))}
        </div>
      </Section>

      {/* Role Router band */}
      <div className="border-y border-fd-border bg-surface-gradient">
        <Section
          eyebrow="Browse by goal"
          title="What are you building?"
          desc="Jump straight to the track matching your team's next milestone."
        >
          <RoleRouter columns={3} />
        </Section>
      </div>

      {/* Latest updates and Production CTA */}
      <Section
        eyebrow="What's new"
        title="Latest developer updates"
        action={
          <div className="flex flex-wrap items-center gap-4 text-sm font-medium">
            <Link href="/docs/start-here/updates" className="inline-flex items-center gap-1 text-fd-primary hover:underline">
              All developer updates <ArrowRight className="size-3.5" />
            </Link>
            <Link
              href="/docs/start-here/changelog"
              className="inline-flex items-center gap-1 text-fd-muted-foreground hover:text-fd-foreground"
            >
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
              className="group flex flex-col rounded-lg border border-fd-border bg-fd-card p-5 transition-colors hover:border-fd-primary/40"
            >
              <div className="flex items-center justify-between gap-2 text-xs text-fd-muted-foreground">
                <span className="font-medium text-fd-primary">{u.tag.replace(/\s*·\s*/g, ' / ')}</span>
                <time className="font-mono">{u.date}</time>
              </div>
              <h3 className="mt-2.5 text-base font-semibold leading-snug group-hover:text-fd-primary">{u.title}</h3>
              <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-fd-muted-foreground">{u.summary}</p>
            </Link>
          ))}
        </div>

        {/* Ready to ship / Enterprise showcase */}
        <div className="mt-10 rounded-xl border border-fd-border bg-cta-gradient p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-fd-primary">Production and Enterprise</p>
              <h3 className="mt-1.5 text-xl font-semibold tracking-tight sm:text-2xl">
                Ready for Mainnet or evaluating MST for enterprise workloads?
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-fd-muted-foreground sm:text-base">
                Work through the interactive launch checklist, explore 8 reference enterprise blueprints with verified
                Solidity templates, or download the Regulatory and Audit Readiness Pack.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/docs/production/mainnet-checklist"
                className="inline-flex items-center gap-2 rounded-lg bg-fd-primary px-4 py-2.5 text-sm font-medium text-fd-primary-foreground transition-colors hover:bg-fd-primary/90"
              >
                Pre-Mainnet checklist <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/docs/enterprise/blueprints/real-estate-tokenization"
                className="inline-flex items-center gap-2 rounded-lg border border-fd-border bg-fd-background px-4 py-2.5 text-sm font-medium transition-colors hover:border-fd-primary/40 hover:bg-fd-card"
              >
                Enterprise blueprints
              </Link>
              <Link
                href="/docs/enterprise/audit-readiness"
                className="inline-flex items-center gap-1 px-2 py-2 text-sm font-medium text-fd-muted-foreground hover:text-fd-foreground"
              >
                Audit pack <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </Section>

      <footer className="border-t border-fd-border bg-fd-muted/25">
        <div className="mx-auto grid w-full max-w-(--fd-layout-width) gap-8 px-4 py-10 text-sm sm:px-8 md:grid-cols-4 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:gap-12 lg:px-12 xl:px-16">
          <div>
            <p className="font-semibold">MST Chain</p>
            <p className="mt-2 leading-relaxed text-fd-muted-foreground">
              Enterprise-ready, EVM-compatible Layer 1 by Masterstroke Technosoft.
            </p>
          </div>
          {[
            [
              'Build',
              [
                ['Start here', '/docs/start-here'],
                ['Network settings', '/docs/start-here/networks'],
                ['JSON-RPC', '/docs/reference/json-rpc'],
                ['Security best practices', '/docs/build/security-best-practices'],
                ['Troubleshooting', '/docs/build/troubleshooting'],
              ],
            ],
            [
              'Ecosystem',
              [
                ['mstblockchain.com', external.website],
                ['Ecosystem projects', external.ecosystem],
                ['ChainBuilders grants', external.chainBuilders],
                ['BridgeKey wallet', external.bridgekey],
                ['Validator portal', external.validatorPortal],
              ],
            ],
            [
              'Resources',
              [
                ['MSTScan', mainnet.explorer!.url],
                ['White paper', '/docs/understand/whitepaper'],
                ['Developer updates', '/docs/start-here/updates'],
                ['Network changelog', '/docs/start-here/changelog'],
                ['llms.txt', '/llms.txt'],
                ['GitHub', external.githubOrg],
                ['Telegram', external.telegram],
                ['WhatsApp', external.whatsapp],
              ],
            ],
          ].map(([title, links]) => (
            <div key={title as string}>
              <p className="mb-3 font-semibold">{title as string}</p>
              <ul className="space-y-2">
                {(links as string[][]).map(([l, h]) => (
                  <li key={l}>
                    <a href={h} className="text-fd-muted-foreground transition-colors hover:text-fd-foreground">
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-fd-border px-4 py-4 text-center text-xs text-fd-muted-foreground">
          Non-custodial by design. This portal never asks for private keys, seed phrases, or signatures.
        </div>
      </footer>
    </div>
  );
}
