import registry from '../../config/rpc-methods.json';
import { getNetwork } from './networks';

export type RpcParam = { name: string; type: string; required: boolean; description: string };
export type RpcMethodDef = {
  name: string;
  namespace: string;
  category: string;
  summary: string;
  params: RpcParam[];
  returns: { type: string; description: string };
  example: unknown[];
  tryIt: boolean;
  mstNotes?: string;
};

export const rpcMethods = registry.methods as RpcMethodDef[];
export const unavailableMethods = registry.unavailable;

export function getMethod(name: string) {
  return rpcMethods.find((m) => m.name === name);
}

export function methodSlug(name: string) {
  return name.toLowerCase().replace(/_/g, '-');
}

/** Per-network sample values for examples (all verified to exist on-chain). */
const samples: Record<string, Record<string, string>> = {
  mainnet: {
    address: '0x0000000000000000000000000000000000001000',
    contract: '0x0000000000000000000000000000000000002005',
    token: '0x0000000000000000000000000000000000002005',
    txHash: '0x74fcaedba29a79d5d40cd8e23b9608186b9ecf39cc18865813d7e603e69e873a',
  },
  coral: {
    address: '0x0000000000000000000000000000000000001000',
    contract: '0x0000000000000000000000000000000000002005',
    token: '0x0000000000000000000000000000000000002005',
    txHash: '0xbf472ca1440f98e02a0ce65a33197d943d7183fc8d6a1dcc346eddf40646f8d8',
  },
  legacy: {
    address: '0x0000000000000000000000000000000000001000',
    contract: '0x0000000000000000000000000000000000002005',
    token: '0x0000000000000000000000000000000000002005',
    txHash: '0xb7edef2b69a4fb4f34f59873402d80f0b2850a0760c5cc484d21eafd9f23cabe',
  },
};

export function resolveSamples(value: unknown, networkId: string): unknown {
  const s = samples[networkId] ?? samples.mainnet;
  if (typeof value === 'string') {
    return value.replace(/\{\{sample\.(\w+)\}\}/g, (_m, k: string) => s[k] ?? `<${k}>`);
  }
  if (Array.isArray(value)) return value.map((v) => resolveSamples(v, networkId));
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, resolveSamples(v, networkId)]));
  }
  return value;
}

export function exampleParams(m: RpcMethodDef, networkId: string) {
  return resolveSamples(m.example, networkId) as unknown[];
}

export function rpcUrl(networkId: string) {
  return getNetwork(networkId)?.rpc.http[0]?.url;
}

export async function rpcCall(url: string, method: string, params: unknown[]) {
  const started = performance.now();
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  });
  const text = await res.text();
  const ms = Math.round(performance.now() - started);
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text };
  }
  return { status: res.status, ms, json };
}
