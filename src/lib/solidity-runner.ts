import {
  decodeErrorResult,
  decodeEventLog,
  decodeFunctionResult,
  encodeDeployData,
  encodeFunctionData,
  getContractAddress,
  parseEther,
  toHex,
  type Abi,
  type AbiFunction,
  type AbiParameter,
  type Address,
  type Hex,
} from 'viem';
import { getNetwork } from './networks';

export const SIM_SENDER = '0x1111111111111111111111111111111111111111' as Address;
export const OSAKA_TX_GAS_CAP = 16_777_216;
export const EIP170_SIZE_LIMIT = 24_576;

export type CompiledContract = {
  name: string;
  abi: Abi;
  bytecode: string;
  deployedBytecodeLength: number;
  creationGas: { executionCost?: string; totalCost?: string } | null;
};

export type SimCallInput = {
  from: Address;
  to?: Address;
  data: Hex;
  value?: Hex;
  gas: Hex;
};

export type DecodedSimOutcome = {
  ok: boolean;
  gasUsed: number;
  rawReturn: Hex;
  decodedOutputs: string[];
  revertReason?: string;
  logs: { eventName: string; args: string }[];
};

export function parseArgValue(raw: string, param: AbiParameter): unknown {
  const val = raw.trim();
  const t = param.type;

  if (t.endsWith('[]') || /\[\d+\]$/.test(t) || t === 'tuple') {
    return JSON.parse(val);
  }
  if (t === 'bool') {
    if (val === 'true' || val === '1') return true;
    if (val === 'false' || val === '0') return false;
    throw new Error(`Invalid boolean for ${param.name || t}: expected true or false`);
  }
  if (t.startsWith('uint') || t.startsWith('int')) {
    if (val === '') throw new Error(`Missing integer value for ${param.name || t}`);
    return BigInt(val);
  }
  if (t === 'address') {
    if (!/^0x[0-9a-fA-F]{40}$/.test(val)) {
      throw new Error(`Invalid address for ${param.name || 'address'}`);
    }
    return val as Address;
  }
  if (t.startsWith('bytes')) {
    if (!val.startsWith('0x')) {
      throw new Error(`Hex string starting with 0x required for ${param.name || t}`);
    }
    return val as Hex;
  }
  return val;
}

export function defaultArgPlaceholder(param: AbiParameter): string {
  const t = param.type;
  if (t === 'address') return SIM_SENDER;
  if (t === 'bool') return 'true';
  if (t.startsWith('uint') || t.startsWith('int')) return '10';
  if (t === 'bytes32') return '0x' + '00'.repeat(32);
  if (t.startsWith('bytes')) return '0x';
  if (t.endsWith('[]')) return '[]';
  return 'hello';
}

export function formatValue(v: unknown): string {
  if (typeof v === 'bigint') return v.toString();
  if (Array.isArray(v)) return `[${v.map(formatValue).join(', ')}]`;
  if (v && typeof v === 'object') {
    return JSON.stringify(
      Object.fromEntries(Object.entries(v).map(([k, val]) => [k, formatValue(val)])),
    );
  }
  return String(v);
}

export function buildDeployData(abi: Abi, bytecode: string, rawArgs: string[]): Hex {
  const ctor = abi.find((item) => item.type === 'constructor');
  const inputs = ctor?.type === 'constructor' ? ctor.inputs : [];
  const args = inputs.map((p, i) => parseArgValue(rawArgs[i] ?? '', p));
  const hexBytecode = (bytecode.startsWith('0x') ? bytecode : `0x${bytecode}`) as Hex;
  return encodeDeployData({ abi, bytecode: hexBytecode, args });
}

export function buildFunctionCall(
  abi: Abi,
  fn: AbiFunction,
  target: Address,
  rawArgs: string[],
  valueMstc?: string,
): SimCallInput {
  const args = fn.inputs.map((p, i) => parseArgValue(rawArgs[i] ?? '', p));
  const data = encodeFunctionData({ abi, functionName: fn.name, args });
  const wei = valueMstc && Number(valueMstc) > 0 ? parseEther(valueMstc) : 0n;
  return {
    from: SIM_SENDER,
    to: target,
    data,
    ...(wei > 0n ? { value: toHex(wei) } : {}),
    gas: toHex(10_000_000),
  };
}

export function expectedSimAddress(): Address {
  return getContractAddress({ from: SIM_SENDER, nonce: 0n });
}

export async function runSimulateCalls(
  networkId: string,
  abi: Abi,
  calls: SimCallInput[],
  inspectFn?: AbiFunction,
): Promise<DecodedSimOutcome> {
  const net = getNetwork(networkId);
  const rpcUrl = net?.rpc.http[0]?.url;
  if (!rpcUrl) throw new Error(`No HTTP RPC configured for ${networkId}`);

  const res = await fetch(rpcUrl, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'eth_simulateV1',
      params: [
        {
          blockStateCalls: [
            {
              stateOverrides: {
                [SIM_SENDER]: { balance: toHex(parseEther('1000')) },
              },
              calls,
            },
          ],
          validation: true,
        },
        'latest',
      ],
    }),
  });

  const json = (await res.json()) as {
    error?: { message: string };
    result?: {
      calls: {
        status: Hex;
        gasUsed: Hex;
        returnData: Hex;
        logs?: { data: Hex; topics: Hex[] }[];
        error?: { message?: string };
      }[];
    }[];
  };

  if (json.error) throw new Error(json.error.message);
  const blockRes = json.result?.[0];
  const last = blockRes?.calls?.[calls.length - 1];
  if (!last) throw new Error('Simulation returned no call result.');

  const ok = last.status === '0x1';
  const gasUsed = parseInt(last.gasUsed || '0x0', 16);
  const rawReturn = (last.returnData || '0x') as Hex;

  let revertReason: string | undefined;
  if (!ok) {
    revertReason = last.error?.message;
    if (rawReturn && rawReturn !== '0x') {
      try {
        const decoded = decodeErrorResult({ abi, data: rawReturn });
        revertReason = `${decoded.errorName}(${(decoded.args ?? []).map(formatValue).join(', ')})`;
      } catch {
        revertReason = revertReason || `Reverted (${rawReturn})`;
      }
    }
  }

  let decodedOutputs: string[] = [];
  if (ok && inspectFn && inspectFn.outputs.length > 0 && rawReturn !== '0x') {
    const decoded = decodeFunctionResult({ abi, functionName: inspectFn.name, data: rawReturn });
    const list = inspectFn.outputs.length > 1 && Array.isArray(decoded) ? decoded : [decoded];
    decodedOutputs = list.map((item, idx) => {
      const label = inspectFn.outputs[idx]?.name || inspectFn.outputs[idx]?.type || `#${idx}`;
      return `${label}: ${formatValue(item)}`;
    });
  }

  const logs: { eventName: string; args: string }[] = [];
  for (const log of last.logs ?? []) {
    try {
      const parsed = decodeEventLog({
        abi,
        data: log.data,
        topics: log.topics as [Hex, ...Hex[]],
      });
      logs.push({
        eventName: parsed.eventName ?? 'Event',
        args: formatValue(parsed.args ?? {}),
      });
    } catch {
      logs.push({ eventName: 'Log', args: log.data });
    }
  }

  return { ok, gasUsed, rawReturn, decodedOutputs, revertReason, logs };
}
