import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  Droplets,
  ExternalLink,
  FileText,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { getNetwork } from '@/lib/networks';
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

const aiAndMcpTools = [
  {
    title: 'MST Docs MCP Server',
    desc: 'Connect Claude, Cursor, VS Code, or Windsurf to mcp.mstblockchain.com for live docs search and retrieval.',
    href: '/docs/tools/ai-tools#mst-docs-mcp-server',
    icon: Bot,
  },
  {
    title: 'llms.txt & Markdown',
    desc: 'Fetch /llms.txt, /llms-full.txt, or append .md to any docs page so agents read verified network parameters.',
    href: '/docs/tools/ai-tools',
    icon: FileText,
  },
  {
    title: 'Agent Skill Pack',
    desc: 'Add mst.cursorrules or AGENTS.md rules to your repo so AI tools respect Osaka limits and chain IDs.',
    href: '/docs/tools/ai-tools#agent-skill-pack',
    icon: Sparkles,
  },
];

const socialLogos = [
  {
    name: 'X',
    href: external.x,
    path: 'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z',
  },
  {
    name: 'LinkedIn',
    href: external.linkedin,
    path: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
  },
  {
    name: 'YouTube',
    href: external.youtube,
    path: 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z',
  },
  {
    name: 'GitHub',
    href: external.githubOrg,
    path: 'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12',
  },
  {
    name: 'Telegram',
    href: external.telegram,
    path: 'M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z',
  },
  {
    name: 'WhatsApp',
    href: external.whatsapp,
    path: 'M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2Zm.01 1.67c2.2 0 4.26.86 5.82 2.42a8.225 8.225 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.24 8.23-1.48 0-2.93-.39-4.19-1.15l-.3-.17-3.12.82.83-3.04-.2-.31a8.264 8.264 0 0 1-1.26-4.38c.01-4.54 3.7-8.24 8.25-8.24Zm4.53 10.2c-.25-.13-1.47-.73-1.7-.81-.23-.08-.39-.13-.56.12-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.09-.17.04-.31-.02-.44-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.42h-.48c-.16 0-.43.06-.66.31-.22.25-.86.84-.86 2.05 0 1.21.88 2.38 1 2.54.13.17 1.73 2.64 4.19 3.7.59.25 1.04.4 1.4.51.59.19 1.13.16 1.55.1.47-.07 1.47-.6 1.67-1.18.21-.58.21-1.08.15-1.18-.07-.1-.23-.17-.48-.3Z',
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
      </Section>

      {/* AI & MCP band */}
      <div className="border-y border-fd-border bg-surface-gradient">
        <Section
          eyebrow="AI and MCP"
          title="Connect your AI coding tools"
          desc="Give Claude, Cursor, VS Code, or Windsurf verified MST Chain parameters, Osaka rules, and live docs context."
          action={
            <Link
              href="/docs/tools/ai-tools"
              className="inline-flex items-center gap-1 text-sm font-medium text-fd-primary hover:underline"
            >
              AI &amp; MCP setup guide <ArrowRight className="size-3.5" />
            </Link>
          }
        >
          <div className="grid gap-4 md:grid-cols-3 lg:gap-6">
            {aiAndMcpTools.map((tool) => {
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

      {/* Role Router */}
      <Section
        eyebrow="Browse by goal"
        title="What are you building?"
        desc="Jump straight to the track matching your team's next milestone."
      >
        <RoleRouter columns={3} />
      </Section>

      {/* Quickstarts and starter tracks band */}
      <div className="border-y border-fd-border bg-surface-gradient">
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
      </div>

      {/* Ready to ship / Enterprise showcase */}
      <section className="mx-auto w-full max-w-(--fd-layout-width) px-4 py-10 sm:px-8 lg:px-12 lg:py-12 xl:px-16">
        <div className="rounded-xl border border-fd-border bg-cta-gradient p-6 sm:p-8">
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
                href="/docs/enterprise/blueprints"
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
      </section>

      <footer className="border-t border-fd-border bg-fd-muted/25">
        <div className="mx-auto grid w-full max-w-(--fd-layout-width) gap-8 px-4 py-10 text-sm sm:px-8 md:grid-cols-4 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:gap-12 lg:px-12 xl:px-16">
          <div>
            <p className="inline-flex items-center gap-2.5 font-display text-lg font-semibold tracking-tight">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/MST-Logo-Official.png" alt="" width={30} height={28} className="h-7 w-auto object-contain" />
              <span>MST Chain</span>
            </p>
            <p className="mt-2 leading-relaxed text-fd-muted-foreground">
              Enterprise-ready, Make-In-India, EVM-compatible Layer-1 by Masterstroke Technosoft Pvt. Ltd.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {socialLogos.map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={s.name}
                  title={s.name}
                  className="inline-flex size-8 items-center justify-center rounded-md border border-fd-border bg-fd-background text-fd-muted-foreground transition-colors hover:border-fd-primary/40 hover:text-fd-foreground"
                >
                  <svg viewBox="0 0 24 24" className="size-4 fill-current" fillRule="evenodd" aria-hidden>
                    <path d={s.path} />
                  </svg>
                </a>
              ))}
            </div>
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
                ['mstchain.com', external.website],
                ['Ecosystem projects', external.ecosystem],
                ['ChainBuilders grants', external.chainBuilders],
                ['BridgeKey wallet', external.bridgekey],
              ],
            ],
            [
              'Resources',
              [
                ['MSTScan', mainnet.explorer!.url],
                ['White paper', '/docs/understand/whitepaper'],
                ['llms.txt', '/llms.txt'],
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
          © 2026 MST Chain. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
