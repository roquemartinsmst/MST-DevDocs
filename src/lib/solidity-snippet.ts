export type PlaygroundSnippetPayload = {
  fileName: string;
  code: string;
};

export const SUPPORTED_SOLC_VERSIONS = ['0.8.33', '0.8.31', '0.8.29', '0.8.24'] as const;
export type SupportedSolcVersion = (typeof SUPPORTED_SOLC_VERSIONS)[number];

/** Encode UTF-8 string cleanly as base64url for URL hash transport. */
function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 1) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(encoded: string): string {
  const b64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
  const bin = atob(b64 + pad);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    bytes[i] = bin.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

/** True when a Solidity snippet is self-contained enough to compile in the browser worker. */
export function isRunnableSoliditySnippet(code: string): boolean {
  const hasPragma = /\bpragma\s+solidity\b/.test(code);
  const hasContract = /\b(?:abstract\s+)?(?:contract|library)\s+[A-Za-z_]\w*\s*(?:is\b[^{]*)?\{/.test(code);
  if (!hasPragma || !hasContract) return false;

  // Browser worker resolves @openzeppelin/contracts/... and https:// imports only.
  const importRegex = /\bimport\s+(?:[\s\S]*?\s+from\s+)?["']([^"']+)["']\s*;/g;
  let m: RegExpExecArray | null;
  while ((m = importRegex.exec(code)) !== null) {
    const target = m[1];
    if (!target.startsWith('@openzeppelin/contracts/') && !target.startsWith('https://')) {
      return false;
    }
  }
  return true;
}

export function inferSolidityFileName(code: string, title?: string): string {
  if (title) {
    const clean = title.trim();
    const base = clean.split('/').pop() ?? clean;
    if (base.endsWith('.sol')) return base;
  }
  const matches = [...code.matchAll(/\b(?:abstract\s+)?(?:contract|library)\s+([A-Za-z_]\w*)/g)];
  const last = matches[matches.length - 1]?.[1];
  return last ? `${last}.sol` : 'Snippet.sol';
}

export function inferSolidityVersion(code: string): SupportedSolcVersion {
  const m = code.match(/\bpragma\s+solidity\s+([^;]+);/);
  if (!m) return '0.8.31';
  const spec = m[1];
  if (spec.includes('0.8.33')) return '0.8.33';
  if (spec.includes('0.8.24') && !spec.includes('^')) return '0.8.24';
  if (spec.includes('0.8.29') && !spec.includes('^')) return '0.8.29';
  return '0.8.31';
}

export function buildPlaygroundHref(payload: PlaygroundSnippetPayload): string {
  const json = JSON.stringify({
    fileName: payload.fileName,
    code: payload.code.trimEnd() + '\n',
  });
  return `/docs/tools/solidity-playground#snippet=${toBase64Url(json)}`;
}

export function decodePlaygroundSnippetHash(hash: string): PlaygroundSnippetPayload | null {
  if (!hash.startsWith('#snippet=')) return null;
  try {
    const raw = fromBase64Url(hash.slice('#snippet='.length));
    const parsed = JSON.parse(raw) as Partial<PlaygroundSnippetPayload>;
    if (typeof parsed.code !== 'string' || !parsed.code.trim()) return null;
    const fileName =
      typeof parsed.fileName === 'string' && parsed.fileName.trim()
        ? parsed.fileName.trim()
        : inferSolidityFileName(parsed.code);
    return { fileName, code: parsed.code };
  } catch {
    return null;
  }
}
