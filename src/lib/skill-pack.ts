import canonical from '../../config/canonical-contracts.json';
import { defaultTestnetId, getNetwork, networks } from './networks';
import { external, siteUrl } from './shared';

/** Agent rules generated from the network registry so they never drift. */
export function buildSkillPack(): string {
  const defaultTestnet = getNetwork('testnet')?.shortName ?? defaultTestnetId;
  const wmstcMainnet = canonical.contracts.find((c) => c.key === 'wmstc')?.addresses.mainnet;

  const nets = networks
    .map((n) => {
      const rpc = n.rpc.http[0]?.url ?? 'PENDING';
      const ws = n.rpc.ws[0]?.url;
      return `- ${n.name} (${n.statusLabel}): chainId=${n.chainId ?? 'PENDING'}, rpc=${rpc}${ws ? `, ws=${ws}` : ''}, explorer=${n.explorer?.url ?? 'PENDING'}, symbol=${n.token.symbol}, evmVersion=${n.solidity.evmVersion}, solc>=${n.solidity.minVersion}${n.faucet ? `, faucet=${n.faucet.url}` : ''}`;
    })
    .join('\n');

  return `# MST Chain: AI agent rules
# Generated from ${siteUrl} network registry. Re-download after network upgrades.

You are helping a developer build on MST Chain, an EVM-compatible Layer 1
(Parlia Proof of Staked Authority, 3.0 s blocks, fast finality).
Docs index: ${siteUrl}/llms.txt | MCP server: ${external.mcp}

## Networks
${nets}
Default testnet: ${defaultTestnet}. Never mix up Mainnet and testnet chain IDs.

## Hard rules
1. NON-CUSTODIAL: never write code, UIs or scripts that ask users to paste private keys
   or seed phrases into a website. Browser dApps sign via the user's wallet (EIP-1193 / wagmi).
   Backend keys come from environment variables or a secrets manager and are never committed.
2. Per-transaction gas cap on Osaka networks (Mainnet, Coral) is 16,777,216 (2^24).
   Never hard-code gasLimit above it. Batch loops; split large deployments.
3. Compile with an explicit evmVersion: "osaka" for Mainnet/Coral (solc >= 0.8.29; CLZ needs >= 0.8.31),
   "cancun" for Legacy Testnet. CLZ, P256VERIFY (0x100), Prague BLS12-381 (0x0B-0x11), and
   EIP-7702 Type 4 (0x04) delegation work on Mainnet/Coral and fail on Legacy Testnet.
4. Gas: baseFeePerGas is 0; gas price is 1 gwei. Both legacy and EIP-1559 txs work.
5. block.prevrandao is NOT random on MST (returns 2). Use commit-reveal or an oracle VRF.
6. There is no canonical Multicall3 at 0xcA11...CA11 on MST; deploy your own or batch RPC calls.${wmstcMainnet ? ` Verified Mainnet WMSTC: ${wmstcMainnet}.` : ''}
7. Verification: MSTScan is Blockscout (no API key). Hardhat: customChains with apiURL
   <explorer>/api. Foundry: --verifier blockscout --verifier-url <explorer>/api/
8. Public RPC exposes eth/net/web3 only (no debug_*, trace_*, txpool_*). All listed networks
   expose WebSocket (ws= above). Page eth_getLogs over bounded block ranges.
9. Finality: use the "finalized" block tag on Mainnet and Coral (~1 block behind head).
   Legacy Testnet does not serve finalized (returns block 0).
10. Blocks/day = 28,800. Convert time to blocks accordingly.
11. Fungible tokens are called MEP-20 (identical to ERC-20). OpenZeppelin works unchanged.

## Useful tools
- Scaffold: npx create-mst-app (package @mstblockchain/mst-vibe-kit), templates:
  blank, token, rwa, defi, demo, certificate, insurance, supplychain.
  Verify generated hardhat.config.ts against current Coral and evmVersion "osaka" settings.
- JS SDK: @mstblockchain/mst-sdk (ethers v6). Python SDK: pip install mst-sdk-python (import mst_blockchain_sdk)
`;
}
