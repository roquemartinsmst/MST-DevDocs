/**
 * Browser Web Worker for Solidity compilation using official soljson WASM builds.
 * Pre-resolves @openzeppelin/contracts and relative imports via jsDelivr before calling solidity_compile.
 */

const COMPILERS = {
  '0.8.33': 'https://binaries.soliditylang.org/bin/soljson-v0.8.33+commit.64118f21.js',
  '0.8.31': 'https://binaries.soliditylang.org/bin/soljson-v0.8.31+commit.fd3a2265.js',
  '0.8.29': 'https://binaries.soliditylang.org/bin/soljson-v0.8.29+commit.ab55807c.js',
  '0.8.24': 'https://binaries.soliditylang.org/bin/soljson-v0.8.24+commit.e11b9ed9.js',
};

const OZ_CDN = 'https://cdn.jsdelivr.net/npm/@openzeppelin/contracts@5.1.0/';
const importCache = new Map();
let loadedVersion = null;
let compileFn = null;
let versionFn = null;

async function ensureCompiler(version) {
  if (loadedVersion === version && compileFn) return;
  const url = COMPILERS[version];
  if (!url) throw new Error('Unsupported compiler version: ' + version);
  if (loadedVersion !== null && loadedVersion !== version) {
    throw new Error('Compiler worker version mismatch; spawn a new worker.');
  }

  importScripts(url);
  const mod = self.Module;
  if (!mod) throw new Error('Failed to load Solidity WASM module.');

  if (mod.calledRun === false) {
    await new Promise((resolve) => {
      const prev = mod.onRuntimeInitialized;
      mod.onRuntimeInitialized = () => {
        if (typeof prev === 'function') prev();
        resolve();
      };
    });
  }

  compileFn = mod.cwrap('solidity_compile', 'string', ['string', 'number']);
  versionFn = mod.cwrap('solidity_version', 'string', []);
  loadedVersion = version;
}

function stripComments(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '');
}

function resolveImportPath(fromFile, importPath) {
  if (!importPath.startsWith('./') && !importPath.startsWith('../')) {
    return importPath;
  }
  const baseUrl = new URL('https://vfs.local/' + fromFile.replace(/^\/+/, ''));
  const resolved = new URL(importPath, baseUrl);
  return resolved.pathname.replace(/^\/+/, '');
}

function toFetchUrl(canonicalPath) {
  if (canonicalPath.startsWith('https://')) return canonicalPath;
  if (canonicalPath.startsWith('@openzeppelin/contracts/')) {
    return OZ_CDN + canonicalPath.slice('@openzeppelin/contracts/'.length);
  }
  return null;
}

async function resolveAllImports(mainFile, mainSource) {
  const sources = { [mainFile]: { content: mainSource } };
  const queue = [{ file: mainFile, content: mainSource }];
  const visited = new Set([mainFile]);
  const importRegex = /\bimport\s+(?:[\s\S]*?\s+from\s+)?["']([^"']+)["']\s*;/g;

  while (queue.length > 0) {
    if (Object.keys(sources).length > 80) {
      throw new Error('Import limit exceeded (max 80 files).');
    }
    const { file, content } = queue.shift();
    const cleaned = stripComments(content);
    let match;
    importRegex.lastIndex = 0;

    while ((match = importRegex.exec(cleaned)) !== null) {
      const rawImport = match[1];
      const canonical = resolveImportPath(file, rawImport);
      if (visited.has(canonical)) continue;
      visited.add(canonical);

      if (importCache.has(canonical)) {
        const cached = importCache.get(canonical);
        sources[canonical] = { content: cached };
        queue.push({ file: canonical, content: cached });
        continue;
      }

      const fetchUrl = toFetchUrl(canonical);
      if (!fetchUrl) {
        throw new Error(
          'Cannot resolve import "' + rawImport + '". Supported imports: @openzeppelin/contracts/... or https:// URLs.',
        );
      }

      const res = await fetch(fetchUrl);
      if (!res.ok) {
        throw new Error('Failed to fetch "' + canonical + '" (' + res.status + ').');
      }
      const text = await res.text();
      importCache.set(canonical, text);
      sources[canonical] = { content: text };
      queue.push({ file: canonical, content: text });
    }
  }

  return sources;
}

self.onmessage = async (event) => {
  const { id, version, evmVersion, optimize, runs, fileName, source } = event.data;
  try {
    await ensureCompiler(version);
    const sources = await resolveAllImports(fileName, source);
    const input = {
      language: 'Solidity',
      sources,
      settings: {
        evmVersion,
        optimizer: { enabled: Boolean(optimize), runs: Number(runs) || 200 },
        outputSelection: {
          '*': {
            '*': ['abi', 'evm.bytecode.object', 'evm.deployedBytecode.object', 'evm.gasEstimates'],
          },
        },
      },
    };

    const output = JSON.parse(compileFn(JSON.stringify(input), 0));
    const rawErrors = output.errors || [];
    const errors = rawErrors.filter((e) => e.severity === 'error');
    const warnings = rawErrors.filter((e) => e.severity !== 'error');

    const fileContracts = (output.contracts && output.contracts[fileName]) || {};
    const contracts = Object.entries(fileContracts)
      .map(([name, data]) => ({
        name,
        abi: data.abi || [],
        bytecode: data.evm?.bytecode?.object || '',
        deployedBytecodeLength: (data.evm?.deployedBytecode?.object?.length || 0) / 2,
        creationGas: data.evm?.gasEstimates?.creation || null,
      }))
      .filter((c) => c.bytecode.length > 0);

    self.postMessage({
      id,
      ok: errors.length === 0,
      versionString: versionFn ? versionFn() : version,
      errors,
      warnings,
      contracts,
    });
  } catch (err) {
    self.postMessage({
      id,
      ok: false,
      errors: [{ severity: 'error', formattedMessage: err?.message || String(err) }],
      warnings: [],
      contracts: [],
    });
  }
};
