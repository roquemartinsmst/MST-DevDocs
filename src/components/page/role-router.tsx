import Link from 'next/link';

function DeployContractIcon() {
  return (
    <svg viewBox="0 0 32 32" className="size-7 shrink-0" fill="none" aria-hidden="true">
      <path d="M16 3 27 9.2v13.6L16 29 5 22.8V9.2L16 3Z" className="fill-fd-foreground/10" />
      <path d="M16 3 27 9.2 16 15.5 5 9.2 16 3Z" className="fill-fd-foreground/20" />
      <path d="M16 15.5 27 9.2v13.6L16 29V15.5Z" className="fill-fd-foreground/80 transition-colors group-hover:fill-fd-foreground" />
      <path d="M11 19.5 16 14l5 5.5-2.1 1.9L16 18.2l-2.9 3.2L11 19.5Z" className="fill-fd-primary" />
    </svg>
  );
}

function FrontendDappIcon() {
  return (
    <svg viewBox="0 0 32 32" className="size-7 shrink-0" fill="none" aria-hidden="true">
      <rect x="3" y="5" width="20" height="15" rx="3" className="fill-fd-foreground/15" />
      <rect x="9" y="12" width="20" height="15" rx="3" className="fill-fd-foreground/85 transition-colors group-hover:fill-fd-foreground" />
      <path d="M9 15a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v2H9v-2Z" className="fill-fd-primary" />
      <rect x="13" y="20" width="8" height="2.2" rx="1.1" className="fill-fd-background" />
    </svg>
  );
}

function RpcApiIcon() {
  return (
    <svg viewBox="0 0 32 32" className="size-7 shrink-0" fill="none" aria-hidden="true">
      <rect x="4" y="6" width="24" height="8.5" rx="2.5" className="fill-fd-foreground/15" />
      <rect x="4" y="17.5" width="24" height="8.5" rx="2.5" className="fill-fd-foreground/85 transition-colors group-hover:fill-fd-foreground" />
      <path d="M19.5 8 13 17h5l-2.5 7 6.5-9h-5l2.5-7Z" className="fill-fd-primary" />
    </svg>
  );
}

function EnterpriseArchitectureIcon() {
  return (
    <svg viewBox="0 0 32 32" className="size-7 shrink-0" fill="none" aria-hidden="true">
      <rect x="4" y="14" width="6.5" height="13" rx="1.5" className="fill-fd-foreground/25" />
      <rect x="12.75" y="9" width="6.5" height="18" rx="1.5" className="fill-fd-foreground/85 transition-colors group-hover:fill-fd-foreground" />
      <rect x="21.5" y="5" width="6.5" height="22" rx="1.5" className="fill-fd-primary" />
    </svg>
  );
}

function ProductionLaunchIcon() {
  return (
    <svg viewBox="0 0 32 32" className="size-7 shrink-0" fill="none" aria-hidden="true">
      <path
        d="M25.5 5.5c-6.2.4-11.2 3.1-14.6 7.5l-4.7 1.3-2.2 3.9 5.1 1.6 3.1 3.1 1.6 5.1 3.9-2.2 1.3-4.7c4.4-3.4 7.1-8.4 7.5-14.6Z"
        className="fill-fd-foreground/85 transition-colors group-hover:fill-fd-foreground"
      />
      <circle cx="18.8" cy="13.2" r="2.6" className="fill-fd-background" />
      <path d="M5.5 26.5c1.5-3.2 3.2-4.6 5.3-5.2-.6 2.1-2 3.8-5.3 5.2Z" className="fill-fd-primary" />
    </svg>
  );
}

function ProtocolBlocksIcon() {
  return (
    <svg viewBox="0 0 32 32" className="size-7 shrink-0" fill="none" aria-hidden="true">
      <rect x="4" y="4" width="11" height="11" rx="2.5" className="fill-fd-foreground/85 transition-colors group-hover:fill-fd-foreground" />
      <rect x="17" y="4" width="11" height="11" rx="2.5" className="fill-fd-foreground/20" />
      <rect x="4" y="17" width="11" height="11" rx="2.5" className="fill-fd-foreground/20" />
      <rect x="17" y="17" width="11" height="11" rx="2.5" className="fill-fd-primary" />
    </svg>
  );
}

export const roles = [
  {
    title: 'Deploy smart contracts',
    desc: 'Hardhat, Foundry or Remix: deployed and verified on testnet in under 15 minutes.',
    href: '/docs/start-here/quickstart-hardhat',
    Icon: DeployContractIcon,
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
    Icon: FrontendDappIcon,
    links: [
      ['Scaffold with create-mst-app', '/docs/build/create-mst-app'],
      ['Frontend integration', '/docs/build/frontend'],
    ],
  },
  {
    title: 'Query APIs & RPCs',
    desc: 'Every JSON-RPC method with a live Try It panel, plus the official SDKs.',
    href: '/docs/reference/json-rpc',
    Icon: RpcApiIcon,
    links: [
      ['JSON-RPC reference', '/docs/reference/json-rpc'],
      ['RPC Playground', '/docs/tools/rpc-playground'],
    ],
  },
  {
    title: 'Evaluate for enterprise',
    desc: 'Solution blueprints, Ethereum migration and audit readiness for architects and CTOs.',
    href: '/docs/enterprise/blueprints/real-estate-tokenization',
    Icon: EnterpriseArchitectureIcon,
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
    Icon: ProductionLaunchIcon,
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
    Icon: ProtocolBlocksIcon,
    links: [
      ['Life of a transaction', '/docs/understand/architecture'],
      ['Osaka EVM changes', '/docs/understand/osaka'],
    ],
  },
] as const;

export function RoleRouter({ columns = 2 }: { columns?: 2 | 3 } = {}) {
  return (
    <div
      className={
        columns === 3
          ? 'not-prose my-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3'
          : 'not-prose my-6 grid gap-4 sm:grid-cols-2'
      }
    >
      {roles.map((r) => {
        const Icon = r.Icon;
        return (
          <div
            key={r.title}
            className="group relative flex flex-col rounded-lg border border-fd-border bg-fd-card p-5 transition-colors hover:border-fd-primary/40"
          >
            <div className="flex items-center gap-3">
              <Icon />
              <Link href={r.href} className="text-base font-semibold after:absolute after:inset-0">
                {r.title}
              </Link>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-fd-muted-foreground">{r.desc}</p>
            <p className="relative z-10 mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-4 text-sm">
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
