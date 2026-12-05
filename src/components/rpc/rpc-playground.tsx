'use client';

import { TryItPanel } from './try-it';

/** Standalone multi-method JSON-RPC console (SRS §4.7). */
export function RpcPlayground() {
  return <TryItPanel method="eth_blockNumber" selectable className="my-6" />;
}
