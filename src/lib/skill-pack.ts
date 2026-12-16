import { networks } from './networks';
import { siteUrl } from './shared';

/** Agent rules generated from the network registry so they never drift. */
export function buildSkillPack(): string {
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
(Parlia Proof of Staked Authority, 3.0 s blocks, fast finality). Docs: ${siteUrl}/llms.txt

## Networks
${nets}
Default testnet: Coral. Never mix up Mainnet and testnet chain IDs.

## Hard rules
1. NON-CUSTODIAL: never write code, UIs or scripts that ask users to paste private keys
   or seed phrases into a website. Browser dApps sign via the user's wallet (EIP-1193 / wagmi).
   Backend keys come from environment variables or a secrets manager and are never committed.
2. Per-transaction gas cap on Osaka networks (Mainnet, Coral) is 16,777,216 (2^24).
   Never hard-code gasLimit above it. Batch loops; split large deployments.
3. Compile with an explicit evmVersion: "osaka" for Mainnet/Coral (solc >= 0.8.29; CLZ needs >= 0.8.31),
   "cancun" for Legacy Testnet. Osaka bytecode (e.g. CLZ) fails on Legacy Testnet.
4. Gas: baseFeePerGas is 0; gas price is 1 gwei. Both legacy and EIP-1559 txs work.
5. block.prevrandao is NOT random on MST (returns 2). Use commit-reveal or an oracle VRF.
6. There is no canonical Multicall3 at 0xcA11...CA11 on MST. Do not assume it exists.
7. Verification: MSTScan is Blockscout (no API key). Hardhat: customChains with apiURL
   <explorer>/api. Foundry: --verifier blockscout --verifier-url <explorer>/api/
8. Public RPC exposes eth/net/web3 only (no debug_*, trace_*, txpool_*). Mainnet (${networks.find((n) => n.id === 'mainnet')?.rpc.ws[0]?.url ?? 'wss://mariorpc.mstblockchain.com'}), Coral (${networks.find((n) => n.id === 'coral')?.rpc.ws[0]?.url ?? 'wss://coralrpc.mstblockchain.com'}), and Legacy (${networks.find((n) => n.id === 'legacy')?.rpc.ws[0]?.url ?? 'wss://testnetrpc.mstblockchain.com'}) expose WebSocket.
   Page eth_getLogs over bounded block ranges.
9. Finality: use the "finalized" block tag on Mainnet (~1 block behind head).
10. Blocks/day = 28,800. Convert time to blocks accordingly.
11. Fungible tokens are called MEP-20 (identical to ERC-20). OpenZeppelin works unchanged.

## Useful tools
- Scaffold: npx create-mst-app (package @mstblockchain/mst-vibe-kit), templates:
  blank, token, rwa, defi, demo, certificate, insurance, supplychain
- JS SDK: @mstblockchain/mst-sdk (ethers v6). Python SDK: pip install mst-sdk-python (import mst_blockchain_sdk)
`;
}
