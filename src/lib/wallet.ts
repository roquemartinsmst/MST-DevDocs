'use client';

import { createStore, type EIP6963ProviderDetail, type Store } from 'mipd';
import { useSyncExternalStore } from 'react';
import walletConfig from '../../config/wallets.json';
import { chainIdHex, type Network } from './networks';

/**
 * Non-custodial wallet helpers (SRS §4.1, Rule 4).
 * Only three RPC methods are ever sent to a wallet:
 *   eth_chainId, wallet_switchEthereumChain (EIP-3326), wallet_addEthereumChain (EIP-3085).
 * No accounts, keys, seed phrases or signatures are requested.
 */

export type WalletConfig = (typeof walletConfig.wallets)[number];
export const supportedWallets: WalletConfig[] = walletConfig.wallets;

export type AddResult =
  | { state: 'added' }
  | { state: 'switched' }
  | { state: 'rejected' }
  | { state: 'not-found' }
  | { state: 'mismatch'; actual: string }
  | { state: 'error'; message: string };

let store: Store | undefined;
function getStore() {
  if (typeof window === 'undefined') return undefined;
  store ??= createStore();
  return store;
}

const EMPTY: readonly EIP6963ProviderDetail[] = [];

/** EIP-6963 provider discovery as a React hook. */
export function useWalletProviders(): readonly EIP6963ProviderDetail[] {
  return useSyncExternalStore(
    (cb) => getStore()?.subscribe(cb) ?? (() => {}),
    () => getStore()?.getProviders() ?? EMPTY,
    () => EMPTY,
  );
}

export function matchWallet(detail: EIP6963ProviderDetail): WalletConfig | undefined {
  return supportedWallets.find(
    (w) =>
      (w.rdns && detail.info.rdns === w.rdns) ||
      detail.info.name.toLowerCase().includes(w.match),
  );
}

export function isMobile(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
}

export function mobileDeepLink(wallet: WalletConfig): string | null {
  if (!wallet.mobileDeepLink || typeof window === 'undefined') return null;
  return wallet.mobileDeepLink
    .replace('{host}', window.location.host)
    .replace('{path}', window.location.pathname);
}

function errorCode(err: unknown): number | undefined {
  const e = err as { code?: number; data?: { originalError?: { code?: number } } };
  return e?.data?.originalError?.code ?? e?.code;
}

export async function addOrSwitchNetwork(
  provider: EIP6963ProviderDetail['provider'],
  network: Network,
): Promise<AddResult> {
  const hex = chainIdHex(network);
  if (!hex || network.rpc.http.length === 0) {
    return { state: 'error', message: 'Network parameters are not published yet.' };
  }

  let added = false;
  try {
    await provider.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: hex }] });
  } catch (err) {
    const code = errorCode(err);
    if (code === 4001) return { state: 'rejected' };
    if (code !== 4902 && code !== -32603) {
      return { state: 'error', message: (err as Error)?.message ?? 'Unknown wallet error' };
    }
    try {
      await provider.request({
        method: 'wallet_addEthereumChain',
        params: [
          {
            chainId: hex,
            chainName: network.name,
            nativeCurrency: {
              name: network.token.name ?? network.token.symbol,
              symbol: network.token.symbol,
              decimals: network.token.decimals,
            },
            rpcUrls: network.rpc.http.map((r) => r.url),
            blockExplorerUrls: network.explorer ? [network.explorer.url] : undefined,
          },
        ],
      });
      added = true;
    } catch (addErr) {
      if (errorCode(addErr) === 4001) return { state: 'rejected' };
      return { state: 'error', message: (addErr as Error)?.message ?? 'Could not add network' };
    }
  }

  // Step 3 — verify the active chain
  const actual = (await provider.request({ method: 'eth_chainId' })) as string;
  if (actual?.toLowerCase() !== hex.toLowerCase()) return { state: 'mismatch', actual };
  return added ? { state: 'added' } : { state: 'switched' };
}
