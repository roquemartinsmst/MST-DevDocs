'use client';

import { useEffect, useState } from 'react';
import { getNetwork } from '@/lib/networks';

/**
 * Reads the latest block height straight from the network's public RPC in the
 * browser. Display only — nothing is written back into networks.json (Rule 2).
 */
export function LiveBlock({ network: id, className }: { network: string; className?: string }) {
  const net = getNetwork(id);
  const rpc = net?.status === 'live' ? net.rpc.http[0]?.url : undefined;
  const [block, setBlock] = useState<number | null>(null);
  const [down, setDown] = useState(false);

  useEffect(() => {
    if (!rpc) return;
    let stop = false;
    const tick = async () => {
      try {
        const res = await fetch(rpc, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'eth_blockNumber', params: [] }),
        });
        const json = (await res.json()) as { result?: string };
        if (!stop && json.result) {
          setBlock(parseInt(json.result, 16));
          setDown(false);
        }
      } catch {
        if (!stop) setDown(true);
      }
    };
    tick();
    const t = setInterval(tick, (net?.blockTimeSeconds ?? 3) * 2000);
    return () => {
      stop = true;
      clearInterval(t);
    };
  }, [rpc, net?.blockTimeSeconds]);

  if (!rpc) return null;
  return (
    <span className={className} aria-live="polite">
      {down ? (
        <span className="text-(--color-warn)">RPC unreachable</span>
      ) : (
        <span className="inline-flex items-center gap-2 font-mono tabular-nums">
          <span className="live-dot" aria-hidden />
          {block == null ? 'syncing…' : `#${block.toLocaleString('en-US')}`}
        </span>
      )}
    </span>
  );
}
