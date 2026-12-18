import type { Root } from 'mdast';
import { visit } from 'unist-util-visit';
import { getNetwork, valueOrPending } from './networks';

/**
 * Replaces `{{network.field}}` tokens inside code blocks and inline code with
 * values from config/networks.json at build time. This keeps chain IDs / RPC
 * URLs out of Markdown (Rule 1: single source of truth) while code samples,
 * copy buttons, search, and /llms.txt all receive real values.
 *
 * Unknown networks or fields fail the build so typos never ship.
 */
const TOKEN = /\{\{\s*([a-z]+)\.([a-zA-Z]+)\s*\}\}/g;

export function replaceNetworkTokens(value: string, file = 'unknown'): string {
  return value.replace(TOKEN, (_m, net: string, field: string) => {
    if (!getNetwork(net)) throw new Error(`[network-vars] Unknown network "${net}" in ${file}`);
    return valueOrPending(net, field);
  });
}

export function remarkNetworkVars() {
  return (tree: Root, file: { path?: string }) => {
    visit(tree, (node) => {
      if ((node.type === 'code' || node.type === 'inlineCode') && 'value' in node) {
        node.value = replaceNetworkTokens(node.value, file.path ?? 'unknown');
      }
      if (node.type === 'link' && 'url' in node) {
        node.url = replaceNetworkTokens(decodeURI(node.url), file.path ?? 'unknown');
      }
    });
  };
}
