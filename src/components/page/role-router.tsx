import Link from 'next/link';
import { Blocks, Building2, Code2, MonitorSmartphone, Server, Search } from 'lucide-react';

export const roles = [
  {
    title: 'Deploy smart contracts',
    desc: 'Hardhat, Foundry or Remix: deployed and verified on testnet in under 15 minutes.',
    href: '/docs/start-here/quickstart-hardhat',
    icon: Code2,
    links: [
      ['Hardhat', '/docs/start-here/quickstart-hardhat'],
      ['Foundry', '/docs/start-here/quickstart-foundry'],
      ['Remix', '/docs/start-here/quickstart-remix'],
    ],
  },
  {
    title: 'Build a dApp frontend',
    desc: 'Connect React / Next.js to MST with wagmi + viem, MetaMask and BridgeKey.',
    href: '/docs/build/frontend',
    icon: MonitorSmartphone,
    links: [
      ['Scaffold with create-mst-app', '/docs/build/create-mst-app'],
      ['Frontend integration', '/docs/build/frontend'],
    ],
  },
  {
    title: 'Query APIs & RPCs',
    desc: 'Every JSON-RPC method with a live Try It panel, plus the official SDKs.',
    href: '/docs/reference/json-rpc',
    icon: Search,
    links: [
      ['JSON-RPC reference', '/docs/reference/json-rpc'],
      ['RPC Playground', '/docs/tools/rpc-playground'],
    ],
  },
  {
    title: 'Evaluate for enterprise',
    desc: 'Solution blueprints, Ethereum migration and audit readiness for architects and CTOs.',
    href: '/docs/enterprise/blueprints/real-estate-tokenization',
    icon: Building2,
    links: [
      ['Blueprints', '/docs/enterprise/blueprints/real-estate-tokenization'],
      ['Migrate from Ethereum', '/docs/enterprise/migrate-from-ethereum'],
      ['Audit readiness', '/docs/enterprise/audit-readiness'],
    ],
  },
  {
    title: 'Go to production',
    desc: 'Pre-Mainnet checklist, deployment, RPC reliability and monitoring.',
    href: '/docs/production/rpc-reliability',
    icon: Server,
    links: [
      ['RPC reliability', '/docs/production/rpc-reliability'],
      ['Monitoring', '/docs/production/monitoring'],
      ['Pre-Mainnet checklist', '/docs/production/mainnet-checklist'],
    ],
  },
  {
    title: 'Understand the protocol',
    desc: 'Parlia PoSA consensus, the gas model and Osaka EVM changes.',
    href: '/docs/understand/architecture',
    icon: Blocks,
    links: [
      ['Life of a transaction', '/docs/understand/architecture'],
      ['Osaka EVM changes', '/docs/understand/osaka'],
    ],
  },
] as const;

export function RoleRouter() {
  return (
    <div className="not-prose my-6 grid gap-px overflow-hidden rounded-lg border border-fd-border bg-fd-border sm:grid-cols-2">
      {roles.map((r) => {
        const Icon = r.icon;
        return (
          <div key={r.title} className="group relative flex flex-col bg-fd-background p-5 transition-colors hover:bg-fd-muted/50">
            <div className="flex items-center gap-2">
              <Icon className="size-4 text-fd-muted-foreground group-hover:text-fd-primary" aria-hidden />
              <Link href={r.href} className="text-[0.95rem] font-semibold after:absolute after:inset-0">
                {r.title}
              </Link>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-fd-muted-foreground">{r.desc}</p>
            <p className="relative z-10 mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
              {r.links.map(([label, href]) => (
                <Link key={href} href={href} className="font-medium text-fd-primary hover:underline">
                  {label}
                </Link>
              ))}
            </p>
          </div>
        );
      })}
    </div>
  );
}
