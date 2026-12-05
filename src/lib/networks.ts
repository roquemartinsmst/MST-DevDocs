import registry from '../../config/networks.json';

export type RpcEndpoint = {
  url: string;
  label: string;
  provider: string;
  official: boolean;
  rateLimit: string | null;
};

export type Network = {
  id: string;
  name: string;
  shortName: string;
  purpose: string;
  status: 'live' | 'pending' | 'deprecated';
  statusLabel: string;
  kind: 'mainnet' | 'testnet';
  chainId: number | null;
  token: { name: string | null; symbol: string; decimals: number };
  rpc: { http: RpcEndpoint[]; ws: RpcEndpoint[] };
  explorer: { name: string; url: string; apiUrl: string; engine: string } | null;
  faucet: { url: string; dripAmount: string | null; rateLimit: string | null } | null;
  evmVersion: string;
  solidity: { evmVersion: string; minVersion: string; notes: string | null };
  blockTimeSeconds: number | null;
  finality: string | null;
  blockGasLimit: number | null;
  txGasCap: number | null;
  clientVersion: string | null;
  lastVerified: string | null;
};

export const networks = registry.networks as Network[];
export const defaultTestnetId = registry.defaultTestnet;

export function getNetwork(id: string): Network | undefined {
  const resolved = id === 'testnet' ? defaultTestnetId : id;
  return networks.find((n) => n.id === resolved);
}

export const liveNetworks = networks.filter((n) => n.status === 'live');

export function chainIdHex(n: Network): string | null {
  return n.chainId == null ? null : `0x${n.chainId.toString(16)}`;
}

export function isConnectable(n: Network): boolean {
  return n.chainId != null && n.rpc.http.length > 0;
}

/** Placeholder rendered when a registry value is not published yet. */
export function pendingToken(networkId: string, field: string): string {
  const net = getNetwork(networkId);
  const label = (net?.shortName ?? networkId).toUpperCase();
  return `<${label}_${field.replace(/([a-z])([A-Z])/g, '$1_$2').toUpperCase()}>`;
}

/** Resolve a `network.field` token (used by the remark plugin and components). */
export function resolveField(networkId: string, field: string): string | null {
  const n = getNetwork(networkId);
  if (!n) return null;
  const UNKNOWN = Symbol('unknown');
  const v = ((): string | number | null | undefined | typeof UNKNOWN => {
    switch (field) {
      case 'id':
        return n.id;
      case 'name':
        return n.name;
      case 'shortName':
        return n.shortName;
      case 'chainId':
        return n.chainId;
      case 'chainIdHex':
        return chainIdHex(n);
      case 'rpc':
        return n.rpc.http[0]?.url;
      case 'ws':
        return n.rpc.ws[0]?.url;
      case 'explorer':
        return n.explorer?.url;
      case 'explorerApi':
        return n.explorer?.apiUrl;
      case 'faucet':
        return n.faucet?.url;
      case 'symbol':
        return n.token.symbol;
      case 'tokenName':
        return n.token.name;
      case 'decimals':
        return n.token.decimals;
      case 'evmVersion':
        return n.solidity.evmVersion;
      case 'solcMin':
        return n.solidity.minVersion;
      case 'blockGasLimit':
        return n.blockGasLimit;
      case 'txGasCap':
        return n.txGasCap;
      case 'blockTime':
        return n.blockTimeSeconds;
      default:
        return UNKNOWN;
    }
  })();
  if (v === UNKNOWN) throw new Error(`Unknown network field "${field}"`);
  return v == null ? null : String(v);
}

export function valueOrPending(networkId: string, field: string): string {
  return resolveField(networkId, field) ?? pendingToken(networkId, field);
}
