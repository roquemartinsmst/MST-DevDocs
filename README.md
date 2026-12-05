# MST Developer Docs (docs.mstblockchain.com)

The developer portal for MST Blockchain. It's built with **Next.js (App Router) + Fumadocs**, following the SRS v2.0 developer-journey architecture.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (also validates frontmatter and network tokens)
npm start
```

`npm run dev` and `npm run build` regenerate the JSON-RPC method pages from `config/rpc-methods.json` automatically.

## Where things live

| Path | What it is |
| --- | --- |
| `config/networks.json` | **Single source of truth** for every network parameter. Edit here, and cards, code samples, the compatibility matrix and the skill pack update together. `null` renders as a visible "Pending" placeholder. |
| `config/canonical-contracts.json` | Multicall, WMSTC, bridge, oracle and system contract addresses |
| `config/rpc-methods.json` | JSON-RPC reference data. One page per method is generated from it. |
| `config/evm-features.json` | Opcode and precompile support per network (EVM feature matrix) |
| `config/changelog.json` | Network changelog entries. Dated live entries auto-flag older pages as "Needs update". |
| `config/estimator-rates.json` | Cost estimator inputs. **Demo prices**, to be replaced with a live feed. |
| `config/wallets.json` | Wallets for the Add-to-Wallet button (EIP-6963 matching) |
| `config/redirects.json` | 301 redirects for the 16 legacy Foundation URLs |
| `content/docs/<stage>/` | MDX pages, one folder per journey stage. `meta.json` controls navigation. |
| `src/components/` | Widgets: wallet button, network cards, Try It / RPC playground, estimator, checklist |
| `public/audit-pack/` | Audit readiness downloads (empty for now) |
| `examples/` | Solidity snippets compiled in CI |

## Writing pages

Every page must declare one Diátaxis type plus freshness metadata. The build fails otherwise:

```yaml
---
title: My page
description: One sentence.
type: how-to            # tutorial | how-to | reference | explanation
networks: [mainnet, coral]
lastReviewed: "2026-11-27"
status: published       # draft | in-review | published | needs-update | deprecated
---
```

**Never hard-code chain IDs or RPC URLs.** Inside code blocks, inline code and link URLs, use tokens that are resolved at build time:

```
{{mainnet.chainId}}  {{mainnet.chainIdHex}}  {{mainnet.rpc}}  {{mainnet.explorer}}  {{mainnet.explorerApi}}
{{coral.*}}  {{legacy.*}}  {{testnet.*}}  (testnet = defaultTestnet in networks.json)
fields: id name shortName chainId chainIdHex rpc ws explorer explorerApi faucet symbol tokenName decimals
        evmVersion solcMin blockGasLimit txGasCap blockTime
```

Unknown networks or fields fail the build. Unpublished values render as `<CORAL_CHAIN_ID>`-style placeholders.

Useful MDX components: `<NetworkCards />`, `<AddToWalletButton network="mainnet" />`, `<PendingNetworkNotice />`, `<CompatibilityMatrix />`, `<EvmFeatureMatrix />`, `<CanonicalContracts />`, `<NetworkChangelog />`, `<RpcPlayground />`, `<CostEstimator />`, `<MainnetChecklist />`, plus the Fumadocs built-ins (`Tabs`, `Steps`, `Callout`, `Cards`, `Files`, `Accordion`).

## Configuration

Copy `.env.example` to `.env.local`:

- `NEXT_PUBLIC_SITE_URL`: public URL, used in llms.txt, the sitemap and AI prompts
- `NEXT_PUBLIC_PLAUSIBLE_DOMAIN`: turns on cookie-less analytics (off when empty)

Set the GitHub repo in `src/lib/shared.ts` (`gitConfig.user`) to turn on the "Edit this page on GitHub" links.

## Guardrails (SRS §7)

- Non-custodial: wallet buttons only call `eth_chainId`, `wallet_switchEthereumChain` and `wallet_addEthereumChain`.
- No login anywhere, and no admin panel. GitHub PR review is the CMS.
- Analytics never send wallet addresses or personal data.
- CI (`.github/workflows/pr-checks.yml`) runs the build, typecheck, internal link check, spelling, gitleaks secret scan, and Solidity snippet compilation.
