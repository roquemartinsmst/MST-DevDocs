'use client';

import Link from 'next/link';
import {
  AlertTriangle,
  CheckCircle2,
  Code2,
  ExternalLink,
  Hammer,
  Loader2,
  Play,
  RotateCcw,
  Terminal,
  Wallet,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  createPublicClient,
  http,
  parseEther,
  toHex,
  type AbiFunction,
  type Address,
  type Hex,
} from 'viem';
import { cn } from '@/lib/cn';
import { getNetwork, liveNetworks } from '@/lib/networks';
import { getSolidityExample, solidityExamples } from '@/lib/solidity-examples';
import {
  EIP170_SIZE_LIMIT,
  OSAKA_TX_GAS_CAP,
  buildDeployData,
  buildFunctionCall,
  defaultArgPlaceholder,
  expectedSimAddress,
  formatValue,
  parseArgValue,
  runSimulateCalls,
  type CompiledContract,
  type DecodedSimOutcome,
  type SimCallInput,
} from '@/lib/solidity-runner';
import { addOrSwitchNetwork, useWalletProviders } from '@/lib/wallet';
import {
  decodePlaygroundSnippetHash,
  inferSolidityVersion,
  SUPPORTED_SOLC_VERSIONS,
  type PlaygroundSnippetPayload,
  type SupportedSolcVersion,
} from '@/lib/solidity-snippet';
import { Badge } from '@/components/ui/badge';
import { CopyButton } from '@/components/ui/copy-button';
import { track } from '@/lib/analytics';

type CompilerDiagnostic = {
  severity: string;
  formattedMessage: string;
};

type CompileResponse = {
  id: number;
  ok: boolean;
  versionString?: string;
  errors: CompilerDiagnostic[];
  warnings: CompilerDiagnostic[];
  contracts: CompiledContract[];
};

const COMPILER_VERSIONS = SUPPORTED_SOLC_VERSIONS;

export function SolidityPlayground() {
  const [exampleId, setExampleId] = useState('counter');
  const [customSnippet, setCustomSnippet] = useState<PlaygroundSnippetPayload | null>(null);
  const [fileName, setFileName] = useState(solidityExamples[0].fileName);
  const [code, setCode] = useState(solidityExamples[0].code);
  const [version, setVersion] = useState<SupportedSolcVersion>(solidityExamples[0].version);
  const [evmVersion, setEvmVersion] = useState<'osaka' | 'cancun'>(solidityExamples[0].evmVersion);
  const [optimize, setOptimize] = useState(true);

  const [compiling, setCompiling] = useState(false);
  const [compiledVersion, setCompiledVersion] = useState<string | null>(null);
  const [errors, setErrors] = useState<CompilerDiagnostic[]>([]);
  const [warnings, setWarnings] = useState<CompilerDiagnostic[]>([]);
  const [contracts, setContracts] = useState<CompiledContract[]>([]);
  const [selectedContractName, setSelectedContractName] = useState<string>('');

  const [execTab, setExecTab] = useState<'simulate' | 'wallet'>('simulate');
  const [simNetwork, setSimNetwork] = useState<'coral' | 'mainnet'>('coral');
  const [ctorArgs, setCtorArgs] = useState<string[]>([]);
  const [ctorValue, setCtorValue] = useState('');

  const [simBusy, setSimBusy] = useState(false);
  const [simDeployCall, setSimDeployCall] = useState<SimCallInput | null>(null);
  const [simAddress, setSimAddress] = useState<Address | null>(null);
  const [simHistory, setSimHistory] = useState<SimCallInput[]>([]);
  const [simDeployOutcome, setSimDeployOutcome] = useState<DecodedSimOutcome | null>(null);
  const [simError, setSimError] = useState<string | null>(null);

  const providers = useWalletProviders();
  const [selectedProviderUuid, setSelectedProviderUuid] = useState<string>('');
  const [walletNetwork, setWalletNetwork] = useState<string>('coral');
  const [mainnetConfirmed, setMainnetConfirmed] = useState(false);
  const [walletBusy, setWalletBusy] = useState(false);
  const [walletError, setWalletError] = useState<string | null>(null);
  const [liveAddress, setLiveAddress] = useState<Address | null>(null);
  const [liveTxHash, setLiveTxHash] = useState<Hex | null>(null);

  const [fnArgs, setFnArgs] = useState<Record<string, string[]>>({});
  const [fnValues, setFnValues] = useState<Record<string, string>>({});
  const [fnResults, setFnResults] = useState<Record<string, DecodedSimOutcome | { error: string }>>({});
  const [fnLiveResults, setFnLiveResults] = useState<Record<string, { text: string; txHash?: Hex; isError?: boolean }>>({});
  const [runningFn, setRunningFn] = useState<string | null>(null);

  const workerRef = useRef<Worker | null>(null);
  const workerVersionRef = useRef<string | null>(null);
  const reqIdRef = useRef(0);
  const pendingRef = useRef(new Map<number, (res: CompileResponse) => void>());
  const customSnippetRef = useRef<PlaygroundSnippetPayload | null>(null);
  const [autoCompileRequest, setAutoCompileRequest] = useState(0);
  const lastHandledAutoCompileRef = useRef(0);

  const activeContract = useMemo(
    () => contracts.find((c) => c.name === selectedContractName) ?? contracts[contracts.length - 1] ?? null,
    [contracts, selectedContractName],
  );

  const constructorAbi = useMemo(() => {
    const item = activeContract?.abi.find((x) => x.type === 'constructor');
    return item?.type === 'constructor' ? item : null;
  }, [activeContract]);

  const functions = useMemo(
    () => (activeContract?.abi.filter((x): x is AbiFunction => x.type === 'function') ?? []),
    [activeContract],
  );

  const resetExecutionState = useCallback(() => {
    setSimDeployCall(null);
    setSimAddress(null);
    setSimHistory([]);
    setSimDeployOutcome(null);
    setSimError(null);
    setLiveAddress(null);
    setLiveTxHash(null);
    setWalletError(null);
    setMainnetConfirmed(false);
    setFnResults({});
    setFnLiveResults({});
  }, []);

  const loadCustomSnippet = useCallback(
    (snippet: PlaygroundSnippetPayload, autoCompile = false) => {
      customSnippetRef.current = snippet;
      setCustomSnippet(snippet);
      setExampleId('custom');
      setFileName(snippet.fileName);
      setCode(snippet.code);
      setVersion(inferSolidityVersion(snippet.code));
      setEvmVersion('osaka');
      setErrors([]);
      setWarnings([]);
      setContracts([]);
      setSelectedContractName('');
      setCompiledVersion(null);
      setCtorArgs([]);
      setCtorValue('');
      setFnArgs({});
      setFnValues({});
      resetExecutionState();
      if (autoCompile) {
        setAutoCompileRequest((n) => n + 1);
      }
    },
    [resetExecutionState],
  );

  const loadExample = useCallback(
    (id: string) => {
      if (id === 'custom' && customSnippetRef.current) {
        loadCustomSnippet(customSnippetRef.current, false);
        return;
      }
      const ex = getSolidityExample(id);
      customSnippetRef.current = null;
      setCustomSnippet(null);
      setExampleId(ex.id);
      setFileName(ex.fileName);
      setCode(ex.code);
      setVersion(ex.version);
      setEvmVersion(ex.evmVersion);
      setErrors([]);
      setWarnings([]);
      setContracts([]);
      setSelectedContractName('');
      setCompiledVersion(null);
      setCtorArgs([]);
      setCtorValue('');
      setFnArgs({});
      setFnValues({});
      resetExecutionState();
    },
    [loadCustomSnippet, resetExecutionState],
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const applyFromUrl = () => {
      const fromHash = decodePlaygroundSnippetHash(window.location.hash);
      if (fromHash) {
        loadCustomSnippet(fromHash, true);
        return;
      }
      const param = new URLSearchParams(window.location.search).get('example');
      if (param) loadExample(param);
    };
    applyFromUrl();
    window.addEventListener('hashchange', applyFromUrl);
    return () => window.removeEventListener('hashchange', applyFromUrl);
  }, [loadCustomSnippet, loadExample]);

  useEffect(() => {
    if (!constructorAbi) {
      setCtorArgs([]);
      return;
    }
    setCtorArgs(constructorAbi.inputs.map((p) => defaultArgPlaceholder(p)));
  }, [constructorAbi]);

  useEffect(() => {
    if (providers.length > 0 && !providers.some((p) => p.info.uuid === selectedProviderUuid)) {
      setSelectedProviderUuid(providers[0].info.uuid);
    }
  }, [providers, selectedProviderUuid]);

  useEffect(() => {
    return () => {
      workerRef.current?.terminate();
      workerRef.current = null;
    };
  }, []);

  const compile = useCallback(async () => {
    setCompiling(true);
    setErrors([]);
    setWarnings([]);
    resetExecutionState();
    track('Solidity Playground: compile', { version, evmVersion });

    try {
      if (!workerRef.current || workerVersionRef.current !== version) {
        workerRef.current?.terminate();
        const worker = new Worker('/workers/solc-worker.js');
        worker.onmessage = (ev: MessageEvent<CompileResponse>) => {
          const cb = pendingRef.current.get(ev.data.id);
          if (cb) {
            pendingRef.current.delete(ev.data.id);
            cb(ev.data);
          }
        };
        worker.onerror = (err) => {
          for (const [, cb] of pendingRef.current) {
            cb({
              id: -1,
              ok: false,
              errors: [{ severity: 'error', formattedMessage: err.message || 'Compiler worker failed.' }],
              warnings: [],
              contracts: [],
            });
          }
          pendingRef.current.clear();
        };
        workerRef.current = worker;
        workerVersionRef.current = version;
      }

      const id = ++reqIdRef.current;
      const result = await new Promise<CompileResponse>((resolve) => {
        pendingRef.current.set(id, resolve);
        workerRef.current!.postMessage({
          id,
          version,
          evmVersion,
          optimize,
          runs: 200,
          fileName,
          source: code,
        });
      });

      setErrors(result.errors);
      setWarnings(result.warnings);
      setContracts(result.contracts);
      setCompiledVersion(result.ok ? result.versionString ?? version : null);
      if (result.contracts.length > 0) {
        const baseName = fileName.replace(/\.sol$/, '');
        const match = result.contracts.find((c) => c.name === baseName) ?? result.contracts[result.contracts.length - 1];
        setSelectedContractName(match.name);
      } else {
        setSelectedContractName('');
      }
    } catch (err) {
      setErrors([{ severity: 'error', formattedMessage: (err as Error)?.message ?? String(err) }]);
      setContracts([]);
    } finally {
      setCompiling(false);
    }
  }, [code, evmVersion, fileName, optimize, resetExecutionState, version]);

  useEffect(() => {
    if (autoCompileRequest === 0 || autoCompileRequest === lastHandledAutoCompileRef.current) return;
    lastHandledAutoCompileRef.current = autoCompileRequest;
    void compile();
  }, [autoCompileRequest, compile]);

  async function handleSimulateDeploy() {
    if (!activeContract) return;
    setSimBusy(true);
    setSimError(null);
    setFnResults({});
    try {
      const data = buildDeployData(activeContract.abi, activeContract.bytecode, ctorArgs);
      const valueWei = ctorValue && Number(ctorValue) > 0 ? parseEther(ctorValue) : 0n;
      const deployCall: SimCallInput = {
        from: '0x1111111111111111111111111111111111111111',
        data,
        ...(valueWei > 0n ? { value: toHex(valueWei) } : {}),
        gas: toHex(10_000_000),
      };
      const outcome = await runSimulateCalls(simNetwork, activeContract.abi, [deployCall]);
      setSimDeployOutcome(outcome);
      if (outcome.ok) {
        setSimDeployCall(deployCall);
        setSimAddress(expectedSimAddress());
        setSimHistory([]);
        track('Solidity Playground: simulate deploy', { network: simNetwork, contract: activeContract.name });
      } else {
        setSimDeployCall(null);
        setSimAddress(null);
        setSimError(outcome.revertReason ?? 'Simulated deployment reverted.');
      }
    } catch (err) {
      setSimError((err as Error)?.message ?? 'Simulation failed');
    } finally {
      setSimBusy(false);
    }
  }

  async function handleSimulateFunction(fn: AbiFunction, idx: number) {
    if (!activeContract || !simDeployCall || !simAddress) return;
    const key = `${fn.name}-${idx}`;
    setRunningFn(key);
    try {
      const call = buildFunctionCall(
        activeContract.abi,
        fn,
        simAddress,
        fnArgs[key] ?? fn.inputs.map((p) => defaultArgPlaceholder(p)),
        fnValues[key],
      );
      const calls = [simDeployCall, ...simHistory, call];
      const outcome = await runSimulateCalls(simNetwork, activeContract.abi, calls, fn);
      setFnResults((prev) => ({ ...prev, [key]: outcome }));
      const isWrite = fn.stateMutability !== 'view' && fn.stateMutability !== 'pure';
      if (outcome.ok && isWrite) {
        setSimHistory((prev) => [...prev, call]);
      }
    } catch (err) {
      setFnResults((prev) => ({ ...prev, [key]: { error: (err as Error)?.message ?? 'Call failed' } }));
    } finally {
      setRunningFn(null);
    }
  }

  async function handleWalletDeploy() {
    if (!activeContract) return;
    const detail = providers.find((p) => p.info.uuid === selectedProviderUuid) ?? providers[0];
    const net = getNetwork(walletNetwork);
    const rpcUrl = net?.rpc.http[0]?.url;
    if (!detail || !net || !rpcUrl) {
      setWalletError('No wallet provider or network RPC available.');
      return;
    }
    if (net.kind === 'mainnet' && !mainnetConfirmed) {
      setWalletError('Confirm the Mainnet warning checkbox before deploying.');
      return;
    }

    setWalletBusy(true);
    setWalletError(null);
    setLiveAddress(null);
    setLiveTxHash(null);
    setFnLiveResults({});

    try {
      const switched = await addOrSwitchNetwork(detail.provider, net);
      if (switched.state === 'rejected') {
        setWalletError('Network switch dismissed in wallet.');
        return;
      }
      if (switched.state === 'error' || switched.state === 'mismatch') {
        setWalletError(switched.state === 'error' ? switched.message : `Chain mismatch: ${switched.actual}`);
        return;
      }

      const accounts = (await detail.provider.request({ method: 'eth_requestAccounts' })) as Address[];
      const from = accounts[0];
      if (!from) throw new Error('No account selected in wallet.');

      const data = buildDeployData(activeContract.abi, activeContract.bytecode, ctorArgs);
      const valueWei = ctorValue && Number(ctorValue) > 0 ? parseEther(ctorValue) : 0n;
      const hash = (await detail.provider.request({
        method: 'eth_sendTransaction',
        params: [
          {
            from,
            data,
            ...(valueWei > 0n ? { value: toHex(valueWei) } : {}),
          },
        ],
      })) as Hex;
      setLiveTxHash(hash);

      const client = createPublicClient({ transport: http(rpcUrl) });
      const receipt = await client.waitForTransactionReceipt({ hash });
      if (receipt.status !== 'success' || !receipt.contractAddress) {
        throw new Error('Deployment transaction reverted on-chain.');
      }
      setLiveAddress(receipt.contractAddress);
      track('Solidity Playground: wallet deploy', { network: walletNetwork, contract: activeContract.name });
    } catch (err) {
      setWalletError((err as Error)?.message ?? 'Wallet deployment failed');
    } finally {
      setWalletBusy(false);
    }
  }

  async function handleLiveFunction(fn: AbiFunction, idx: number) {
    if (!activeContract || !liveAddress) return;
    const key = `${fn.name}-${idx}`;
    const net = getNetwork(walletNetwork);
    const rpcUrl = net?.rpc.http[0]?.url;
    if (!net || !rpcUrl) return;

    setRunningFn(`live-${key}`);
    try {
      const raw = fnArgs[key] ?? fn.inputs.map((p) => defaultArgPlaceholder(p));
      const args = fn.inputs.map((p, i) => parseArgValue(raw[i] ?? '', p));
      const client = createPublicClient({ transport: http(rpcUrl) });
      const isRead = fn.stateMutability === 'view' || fn.stateMutability === 'pure';

      if (isRead) {
        const result = await client.readContract({
          address: liveAddress,
          abi: activeContract.abi,
          functionName: fn.name,
          args,
        });
        setFnLiveResults((prev) => ({ ...prev, [key]: { text: formatValue(result) } }));
      } else {
        const detail = providers.find((p) => p.info.uuid === selectedProviderUuid) ?? providers[0];
        if (!detail) throw new Error('No wallet provider selected.');
        const accounts = (await detail.provider.request({ method: 'eth_requestAccounts' })) as Address[];
        const from = accounts[0];
        if (!from) throw new Error('No account connected.');
        const call = buildFunctionCall(activeContract.abi, fn, liveAddress, raw, fnValues[key]);
        const hash = (await detail.provider.request({
          method: 'eth_sendTransaction',
          params: [
            {
              from,
              to: liveAddress,
              data: call.data,
              ...(call.value ? { value: call.value } : {}),
            },
          ],
        })) as Hex;
        setFnLiveResults((prev) => ({ ...prev, [key]: { text: 'Pending confirmation…', txHash: hash } }));
        const receipt = await client.waitForTransactionReceipt({ hash });
        setFnLiveResults((prev) => ({
          ...prev,
          [key]: {
            text: receipt.status === 'success' ? `Confirmed (gas used: ${receipt.gasUsed.toLocaleString('en-US')})` : 'Reverted on-chain',
            txHash: hash,
            isError: receipt.status !== 'success',
          },
        }));
      }
    } catch (err) {
      setFnLiveResults((prev) => ({
        ...prev,
        [key]: { text: (err as Error)?.message ?? 'Call failed', isError: true },
      }));
    } finally {
      setRunningFn(null);
    }
  }

  function handleEditorKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      void compile();
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const el = e.currentTarget;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const next = code.slice(0, start) + '  ' + code.slice(end);
      setCode(next);
      requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = start + 2;
      });
    }
  }

  const sizePct = activeContract ? Math.min(100, Math.round((activeContract.deployedBytecodeLength / EIP170_SIZE_LIMIT) * 100)) : 0;
  const activeWalletNet = getNetwork(walletNetwork);

  return (
    <div className="not-prose my-6 space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-fd-border bg-fd-card p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="sol-example" className="text-xs font-medium text-fd-muted-foreground">
            Snippet
          </label>
          <select
            id="sol-example"
            value={exampleId}
            onChange={(e) => loadExample(e.target.value)}
            className="rounded-lg border border-fd-border bg-fd-background px-2.5 py-1.5 text-sm font-medium outline-none focus:border-fd-primary"
          >
            {customSnippet && (
              <option value="custom">Doc snippet ({customSnippet.fileName})</option>
            )}
            {solidityExamples.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="sol-version" className="text-xs font-medium text-fd-muted-foreground">
            solc
          </label>
          <select
            id="sol-version"
            value={version}
            onChange={(e) => setVersion(e.target.value as (typeof COMPILER_VERSIONS)[number])}
            className="rounded-lg border border-fd-border bg-fd-background px-2.5 py-1.5 font-mono text-xs outline-none focus:border-fd-primary"
          >
            {COMPILER_VERSIONS.map((v) => (
              <option key={v} value={v}>
                {v}{v === '0.8.31' ? ' (default)' : v === '0.8.24' ? ' (Legacy)' : ''}
              </option>
            ))}
          </select>

          <label htmlFor="sol-evm" className="text-xs font-medium text-fd-muted-foreground">
            EVM
          </label>
          <select
            id="sol-evm"
            value={evmVersion}
            onChange={(e) => setEvmVersion(e.target.value as 'osaka' | 'cancun')}
            className="rounded-lg border border-fd-border bg-fd-background px-2.5 py-1.5 font-mono text-xs outline-none focus:border-fd-primary"
          >
            <option value="osaka">osaka (Mainnet &amp; Coral)</option>
            <option value="cancun">cancun (Legacy)</option>
          </select>

          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-fd-border bg-fd-background px-2.5 py-1.5 text-xs">
            <input
              type="checkbox"
              checked={optimize}
              onChange={(e) => setOptimize(e.target.checked)}
              className="accent-fd-primary"
            />
            Optimize (200)
          </label>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => loadExample(exampleId)}
            title="Reset editor to example"
            className="inline-flex items-center gap-1.5 rounded-lg border border-fd-border px-2.5 py-1.5 text-xs text-fd-muted-foreground hover:bg-fd-accent hover:text-fd-foreground"
          >
            <RotateCcw className="size-3.5" /> Reset
          </button>
          <button
            type="button"
            onClick={() => void compile()}
            disabled={compiling}
            className="inline-flex items-center gap-1.5 rounded-lg bg-fd-primary px-4 py-1.5 text-sm font-medium text-fd-primary-foreground shadow-sm transition-colors hover:bg-fd-primary/90 disabled:opacity-60"
          >
            {compiling ? <Loader2 className="size-4 animate-spin" /> : <Hammer className="size-4" />}
            {compiling ? 'Compiling…' : 'Compile'}
          </button>
        </div>
      </div>

      {/* Main workspace */}
      <div className="grid gap-5 xl:grid-cols-[1.15fr_1fr]">
        {/* Left: Editor + Diagnostics */}
        <div className="flex min-w-0 flex-col overflow-hidden rounded-lg border border-fd-border bg-fd-card">
          <div className="flex items-center justify-between gap-2 border-b border-fd-border bg-fd-background px-4 py-2">
            <div className="flex items-center gap-2">
              <Code2 className="size-4 text-fd-primary" />
              <span className="font-mono text-xs font-medium">{fileName}</span>
              <span className="text-xs text-fd-muted-foreground">· {code.split('\n').length} lines</span>
            </div>
            <div className="flex items-center gap-2">
              {compiledVersion && (
                <Badge tone="ok" icon={<CheckCircle2 className="size-3" />}>
                  Compiled
                </Badge>
              )}
              <CopyButton value={code} label="Solidity source" showLabel />
            </div>
          </div>

          <textarea
            aria-label="Solidity source code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            onKeyDown={handleEditorKeyDown}
            spellCheck={false}
            rows={20}
            className="w-full flex-1 resize-y bg-fd-card p-4 font-mono text-[0.8rem] leading-6 outline-none focus:bg-fd-background/40"
          />

          <div className="border-t border-fd-border bg-fd-background px-4 py-2 text-[0.72rem] text-fd-muted-foreground">
            Supports <code className="font-mono">@openzeppelin/contracts</code> imports and{' '}
            <kbd className="rounded border border-fd-border px-1 font-mono">Ctrl/⌘ + Enter</kbd> to compile in-browser.
          </div>

          {(compiling || errors.length > 0 || warnings.length > 0) && (
            <div className="space-y-2 border-t border-fd-border p-3">
              {compiling && (
                <p className="flex items-center gap-2 text-xs text-fd-muted-foreground">
                  <Loader2 className="size-3.5 animate-spin text-fd-primary" />
                  Loading solc {version} WASM &amp; resolving imports…
                </p>
              )}
              {errors.map((e, i) => (
                <pre
                  key={`err-${i}`}
                  className="overflow-x-auto whitespace-pre-wrap rounded-lg border border-fd-primary/30 bg-fd-accent p-2.5 font-mono text-[0.75rem] text-fd-primary"
                >
                  {e.formattedMessage}
                </pre>
              ))}
              {warnings.map((w, i) => (
                <pre
                  key={`warn-${i}`}
                  className="overflow-x-auto whitespace-pre-wrap rounded-lg border border-(--color-warn)/30 bg-(--color-warn-soft) p-2.5 font-mono text-[0.75rem] text-(--color-warn)"
                >
                  {w.formattedMessage}
                </pre>
              ))}
            </div>
          )}
        </div>

        {/* Right: Artifacts & Runner */}
        <div className="flex min-w-0 flex-col overflow-hidden rounded-lg border border-fd-border bg-fd-card">
          {!activeContract ? (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
              <Terminal className="size-8 text-fd-muted-foreground/60" />
              <p className="mt-3 font-display text-base font-semibold">Compile to inspect &amp; test</p>
              <p className="mt-1 max-w-sm text-sm text-fd-muted-foreground">
                Click <strong>Compile</strong> to generate ABI &amp; bytecode for MST ({evmVersion}), then simulate
                instantly on Coral Testnet or deploy with your wallet.
              </p>
              <button
                type="button"
                onClick={() => void compile()}
                disabled={compiling}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-fd-primary px-4 py-2 text-sm font-medium text-fd-primary-foreground hover:bg-fd-primary/90"
              >
                <Hammer className="size-4" /> Compile {fileName}
              </button>
            </div>
          ) : (
            <div className="flex flex-1 flex-col">
              {/* Contract summary header */}
              <div className="space-y-3 border-b border-fd-border bg-fd-background p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-fd-muted-foreground">Contract</span>
                    <select
                      aria-label="Compiled contract"
                      value={activeContract.name}
                      onChange={(e) => {
                        setSelectedContractName(e.target.value);
                        resetExecutionState();
                      }}
                      className="rounded-lg border border-fd-border bg-fd-card px-2.5 py-1 font-mono text-xs font-semibold outline-none"
                    >
                      {contracts.map((c) => (
                        <option key={c.name} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CopyButton
                      value={JSON.stringify(activeContract.abi, null, 2)}
                      label="ABI"
                      showLabel
                    />
                    <CopyButton value={`0x${activeContract.bytecode}`} label="Bytecode" showLabel />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-fd-muted-foreground">
                  <span>
                    Size:{' '}
                    <strong
                      className={cn(
                        activeContract.deployedBytecodeLength > EIP170_SIZE_LIMIT
                          ? 'text-fd-primary'
                          : 'text-fd-foreground',
                      )}
                    >
                      {activeContract.deployedBytecodeLength.toLocaleString('en-US')}
                    </strong>{' '}
                    / {EIP170_SIZE_LIMIT.toLocaleString('en-US')} B ({sizePct}%)
                  </span>
                  <span>Per-tx cap: {OSAKA_TX_GAS_CAP.toLocaleString('en-US')} gas</span>
                </div>
              </div>

              {/* Execution mode tabs */}
              <div className="flex border-b border-fd-border bg-fd-muted/40 p-1">
                <button
                  type="button"
                  onClick={() => setExecTab('simulate')}
                  className={cn(
                    'flex-1 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
                    execTab === 'simulate'
                      ? 'bg-fd-card text-fd-foreground shadow-sm'
                      : 'text-fd-muted-foreground hover:text-fd-foreground',
                  )}
                >
                  Simulate (No wallet)
                </button>
                <button
                  type="button"
                  onClick={() => setExecTab('wallet')}
                  className={cn(
                    'flex-1 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
                    execTab === 'wallet'
                      ? 'bg-fd-card text-fd-foreground shadow-sm'
                      : 'text-fd-muted-foreground hover:text-fd-foreground',
                  )}
                >
                  Deploy with Wallet
                </button>
              </div>

              {/* Execution body */}
              <div className="flex-1 space-y-4 overflow-y-auto p-4">
                {execTab === 'simulate' ? (
                  <>
                    <div className="space-y-3 rounded-lg border border-fd-border bg-fd-background p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-medium">Simulated network (<code className="font-mono">eth_simulateV1</code>)</span>
                        <div className="inline-flex rounded-lg border border-fd-border bg-fd-muted p-0.5">
                          {(['coral', 'mainnet'] as const).map((netId) => (
                            <button
                              key={netId}
                              type="button"
                              onClick={() => {
                                setSimNetwork(netId);
                                resetExecutionState();
                              }}
                              className={cn(
                                'rounded-md px-2 py-0.5 text-xs transition-colors',
                                simNetwork === netId
                                  ? 'bg-fd-background font-medium shadow-sm'
                                  : 'text-fd-muted-foreground',
                              )}
                            >
                              {netId === 'coral' ? 'Coral Testnet' : 'Mainnet'}
                            </button>
                          ))}
                        </div>
                      </div>

                      {constructorAbi && constructorAbi.inputs.length > 0 && (
                        <div className="space-y-2">
                          {constructorAbi.inputs.map((inp, idx) => (
                            <div key={`${inp.name}-${idx}`}>
                              <label className="mb-1 block font-mono text-[0.72rem] text-fd-muted-foreground">
                                {inp.name || `arg${idx}`} ({inp.type})
                              </label>
                              <input
                                type="text"
                                value={ctorArgs[idx] ?? ''}
                                onChange={(e) =>
                                  setCtorArgs((prev) => {
                                    const next = [...prev];
                                    next[idx] = e.target.value;
                                    return next;
                                  })
                                }
                                className="w-full rounded-lg border border-fd-border bg-fd-card px-2.5 py-1.5 font-mono text-xs outline-none focus:border-fd-primary"
                              />
                            </div>
                          ))}
                        </div>
                      )}

                      {constructorAbi?.stateMutability === 'payable' && (
                        <div>
                          <label className="mb-1 block font-mono text-[0.72rem] text-fd-muted-foreground">
                            Deploy value (MSTC)
                          </label>
                          <input
                            type="text"
                            placeholder="0"
                            value={ctorValue}
                            onChange={(e) => setCtorValue(e.target.value)}
                            className="w-full rounded-lg border border-fd-border bg-fd-card px-2.5 py-1.5 font-mono text-xs outline-none focus:border-fd-primary"
                          />
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void handleSimulateDeploy()}
                          disabled={simBusy}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-fd-primary px-3 py-1.5 text-xs font-medium text-fd-primary-foreground hover:bg-fd-primary/90 disabled:opacity-60"
                        >
                          {simBusy ? <Loader2 className="size-3.5 animate-spin" /> : <Play className="size-3.5" />}
                          {simAddress ? 'Re-deploy simulation' : 'Simulate Deploy'}
                        </button>
                        {simAddress && (
                          <button
                            type="button"
                            onClick={resetExecutionState}
                            className="rounded-lg border border-fd-border px-2.5 py-1.5 text-xs text-fd-muted-foreground hover:bg-fd-accent"
                          >
                            Clear session
                          </button>
                        )}
                      </div>

                      {simError && (
                        <p className="flex items-start gap-1.5 text-xs text-fd-primary">
                          <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
                          <span>{simError}</span>
                        </p>
                      )}

                      {simAddress && simDeployOutcome && (
                        <div className="rounded-lg border border-(--color-ok)/25 bg-(--color-ok-soft) p-2.5 text-xs">
                          <p className="font-medium text-(--color-ok)">
                            Simulated at <code className="font-mono">{simAddress}</code>
                          </p>
                          <p className="mt-0.5 text-fd-muted-foreground">
                            Deploy gas: {simDeployOutcome.gasUsed.toLocaleString('en-US')} (
                            {((simDeployOutcome.gasUsed / OSAKA_TX_GAS_CAP) * 100).toFixed(2)}% of 16.7M cap) ·{' '}
                            {simHistory.length} state-changing call{simHistory.length === 1 ? '' : 's'} queued
                          </p>
                        </div>
                      )}
                    </div>

                    {simAddress && (
                      <div className="space-y-2.5">
                        <p className="eyebrow">Contract methods</p>
                        {functions.map((fn, idx) => {
                          const key = `${fn.name}-${idx}`;
                          const isRead = fn.stateMutability === 'view' || fn.stateMutability === 'pure';
                          const outcome = fnResults[key];
                          const args = fnArgs[key] ?? fn.inputs.map((p) => defaultArgPlaceholder(p));
                          return (
                            <div key={key} className="rounded-lg border border-fd-border bg-fd-background p-3">
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <code className="font-mono text-xs font-semibold">{fn.name}</code>
                                  <Badge tone={isRead ? 'info' : 'brand'}>
                                    {isRead ? fn.stateMutability : fn.stateMutability === 'payable' ? 'payable' : 'write'}
                                  </Badge>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => void handleSimulateFunction(fn, idx)}
                                  disabled={runningFn === key}
                                  className="inline-flex items-center gap-1 rounded-md border border-fd-border bg-fd-card px-2.5 py-1 text-xs font-medium hover:bg-fd-accent disabled:opacity-60"
                                >
                                  {runningFn === key ? (
                                    <Loader2 className="size-3 animate-spin" />
                                  ) : (
                                    <Play className="size-3" />
                                  )}
                                  Run
                                </button>
                              </div>

                              {fn.inputs.length > 0 && (
                                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                                  {fn.inputs.map((inp, pIdx) => (
                                    <input
                                      key={`${inp.name}-${pIdx}`}
                                      type="text"
                                      placeholder={`${inp.name || `arg${pIdx}`} (${inp.type})`}
                                      aria-label={`${fn.name} ${inp.name || `arg${pIdx}`}`}
                                      value={args[pIdx] ?? ''}
                                      onChange={(e) =>
                                        setFnArgs((prev) => {
                                          const cur = [...(prev[key] ?? fn.inputs.map((p) => defaultArgPlaceholder(p)))];
                                          cur[pIdx] = e.target.value;
                                          return { ...prev, [key]: cur };
                                        })
                                      }
                                      className="rounded-lg border border-fd-border bg-fd-card px-2 py-1 font-mono text-xs outline-none focus:border-fd-primary"
                                    />
                                  ))}
                                </div>
                              )}

                              {fn.stateMutability === 'payable' && (
                                <input
                                  type="text"
                                  placeholder="Value in MSTC (e.g. 0.1)"
                                  value={fnValues[key] ?? ''}
                                  onChange={(e) => setFnValues((prev) => ({ ...prev, [key]: e.target.value }))}
                                  className="mt-2 w-full rounded-lg border border-fd-border bg-fd-card px-2 py-1 font-mono text-xs outline-none focus:border-fd-primary"
                                />
                              )}

                              {outcome && (
                                <div className="mt-2 rounded-lg border border-fd-border bg-fd-card p-2 font-mono text-[0.72rem]">
                                  {'error' in outcome ? (
                                    <p className="text-fd-primary">{outcome.error}</p>
                                  ) : !outcome.ok ? (
                                    <p className="text-fd-primary">
                                      Reverted ({outcome.gasUsed.toLocaleString('en-US')} gas):{' '}
                                      {outcome.revertReason ?? outcome.rawReturn}
                                    </p>
                                  ) : (
                                    <div className="space-y-1">
                                      {outcome.decodedOutputs.length > 0 ? (
                                        outcome.decodedOutputs.map((line, lIdx) => (
                                          <p key={lIdx} className="break-all text-(--color-ok)">
                                            → {line}
                                          </p>
                                        ))
                                      ) : (
                                        <p className="text-(--color-ok)">→ Success</p>
                                      )}
                                      {outcome.logs.map((lg, lIdx) => (
                                        <p key={lIdx} className="break-all text-fd-muted-foreground">
                                          event {lg.eventName} {lg.args}
                                        </p>
                                      ))}
                                      <p className="text-fd-muted-foreground">
                                        gasUsed: {outcome.gasUsed.toLocaleString('en-US')}
                                      </p>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <div className="space-y-3 rounded-lg border border-fd-border bg-fd-background p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-medium">Target network</span>
                        <select
                          aria-label="Wallet deploy network"
                          value={walletNetwork}
                          onChange={(e) => {
                            setWalletNetwork(e.target.value);
                            setMainnetConfirmed(false);
                            setLiveAddress(null);
                            setLiveTxHash(null);
                            setWalletError(null);
                            setFnLiveResults({});
                          }}
                          className="rounded-lg border border-fd-border bg-fd-card px-2.5 py-1 text-xs outline-none"
                        >
                          {liveNetworks.map((n) => (
                            <option key={n.id} value={n.id}>
                              {n.kind === 'mainnet'
                                ? `${n.name} (${n.chainId}, real MSTC)`
                                : n.id === 'coral'
                                  ? `${n.name} (${n.chainId}, default testnet)`
                                  : `${n.name} (${n.chainId})`}
                            </option>
                          ))}
                        </select>
                      </div>

                      {providers.length === 0 ? (
                        <p className="text-xs text-fd-muted-foreground">
                          No injected browser wallet found. Install{' '}
                          <Link href="/docs/start-here/add-to-wallet" className="text-fd-primary hover:underline">
                            BridgeKey or MetaMask
                          </Link>{' '}
                          to deploy on-chain, or use <strong>Simulate (No wallet)</strong>.
                        </p>
                      ) : (
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-medium">Wallet</span>
                          <select
                            aria-label="EIP-6963 wallet"
                            value={selectedProviderUuid}
                            onChange={(e) => setSelectedProviderUuid(e.target.value)}
                            className="rounded-lg border border-fd-border bg-fd-card px-2.5 py-1 text-xs outline-none"
                          >
                            {providers.map((p) => (
                              <option key={p.info.uuid} value={p.info.uuid}>
                                {p.info.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      {constructorAbi && constructorAbi.inputs.length > 0 && (
                        <div className="space-y-2">
                          {constructorAbi.inputs.map((inp, idx) => (
                            <div key={`${inp.name}-${idx}`}>
                              <label className="mb-1 block font-mono text-[0.72rem] text-fd-muted-foreground">
                                {inp.name || `arg${idx}`} ({inp.type})
                              </label>
                              <input
                                type="text"
                                value={ctorArgs[idx] ?? ''}
                                onChange={(e) =>
                                  setCtorArgs((prev) => {
                                    const next = [...prev];
                                    next[idx] = e.target.value;
                                    return next;
                                  })
                                }
                                className="w-full rounded-lg border border-fd-border bg-fd-card px-2.5 py-1.5 font-mono text-xs outline-none focus:border-fd-primary"
                              />
                            </div>
                          ))}
                        </div>
                      )}

                      {activeWalletNet?.kind === 'mainnet' && (
                        <div
                          role="alert"
                          className="rounded-lg border border-(--color-warn)/40 bg-(--color-warn-soft) p-3 text-xs"
                        >
                          <div className="flex items-start gap-2">
                            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-(--color-warn)" />
                            <div className="space-y-1.5">
                              <p className="font-semibold text-fd-foreground">
                                Deploying to {activeWalletNet.name} (Chain ID {activeWalletNet.chainId})
                              </p>
                              <p className="text-fd-muted-foreground">
                                This broadcasts a permanent transaction that spends real{' '}
                                <strong className="text-fd-foreground">{activeWalletNet.token.symbol}</strong> for gas
                                and cannot be undone. Test on Coral Testnet first.
                              </p>
                              <label className="mt-1 flex cursor-pointer items-start gap-2 pt-0.5 font-medium text-fd-foreground">
                                <input
                                  type="checkbox"
                                  checked={mainnetConfirmed}
                                  onChange={(e) => setMainnetConfirmed(e.target.checked)}
                                  className="mt-0.5 accent-fd-primary"
                                />
                                <span>I understand this costs real {activeWalletNet.token.symbol} and cannot be undone.</span>
                              </label>
                            </div>
                          </div>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => void handleWalletDeploy()}
                        disabled={
                          walletBusy ||
                          providers.length === 0 ||
                          (activeWalletNet?.kind === 'mainnet' && !mainnetConfirmed)
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg bg-fd-primary px-3 py-1.5 text-xs font-medium text-fd-primary-foreground hover:bg-fd-primary/90 disabled:opacity-50"
                      >
                        {walletBusy ? <Loader2 className="size-3.5 animate-spin" /> : <Wallet className="size-3.5" />}
                        {activeWalletNet?.kind === 'mainnet' ? 'Deploy to Mainnet' : 'Deploy via Wallet'}
                      </button>

                      {walletError && (
                        <p className="flex items-start gap-1.5 text-xs text-fd-primary">
                          <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
                          <span>{walletError}</span>
                        </p>
                      )}

                      {liveTxHash && activeWalletNet?.explorer && (
                        <p className="text-xs text-fd-muted-foreground">
                          Tx:{' '}
                          <a
                            href={`${activeWalletNet.explorer.url}/tx/${liveTxHash}`}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="inline-flex items-center gap-1 font-mono text-fd-primary hover:underline"
                          >
                            {liveTxHash.slice(0, 14)}… <ExternalLink className="size-3" />
                          </a>
                        </p>
                      )}

                      {liveAddress && activeWalletNet?.explorer && (
                        <div className="rounded-lg border border-(--color-ok)/25 bg-(--color-ok-soft) p-2.5 text-xs">
                          <span className="font-medium text-(--color-ok)">Deployed: </span>
                          <a
                            href={`${activeWalletNet.explorer.url}/address/${liveAddress}`}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="inline-flex items-center gap-1 font-mono text-fd-primary hover:underline"
                          >
                            {liveAddress} <ExternalLink className="size-3" />
                          </a>
                        </div>
                      )}
                    </div>

                    {liveAddress && (
                      <div className="space-y-2.5">
                        <p className="eyebrow">Live contract methods</p>
                        {functions.map((fn, idx) => {
                          const key = `${fn.name}-${idx}`;
                          const isRead = fn.stateMutability === 'view' || fn.stateMutability === 'pure';
                          const res = fnLiveResults[key];
                          const args = fnArgs[key] ?? fn.inputs.map((p) => defaultArgPlaceholder(p));
                          return (
                            <div key={key} className="rounded-lg border border-fd-border bg-fd-background p-3">
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <code className="font-mono text-xs font-semibold">{fn.name}</code>
                                  <Badge tone={isRead ? 'info' : 'brand'}>{isRead ? 'read' : 'write'}</Badge>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => void handleLiveFunction(fn, idx)}
                                  disabled={runningFn === `live-${key}`}
                                  className="inline-flex items-center gap-1 rounded-md border border-fd-border bg-fd-card px-2.5 py-1 text-xs font-medium hover:bg-fd-accent disabled:opacity-60"
                                >
                                  {runningFn === `live-${key}` ? (
                                    <Loader2 className="size-3 animate-spin" />
                                  ) : (
                                    <Play className="size-3" />
                                  )}
                                  {isRead ? 'Read' : 'Send'}
                                </button>
                              </div>
                              {fn.inputs.length > 0 && (
                                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                                  {fn.inputs.map((inp, pIdx) => (
                                    <input
                                      key={`${inp.name}-${pIdx}`}
                                      type="text"
                                      placeholder={`${inp.name || `arg${pIdx}`} (${inp.type})`}
                                      value={args[pIdx] ?? ''}
                                      onChange={(e) =>
                                        setFnArgs((prev) => {
                                          const cur = [...(prev[key] ?? fn.inputs.map((p) => defaultArgPlaceholder(p)))];
                                          cur[pIdx] = e.target.value;
                                          return { ...prev, [key]: cur };
                                        })
                                      }
                                      className="rounded-lg border border-fd-border bg-fd-card px-2 py-1 font-mono text-xs outline-none focus:border-fd-primary"
                                    />
                                  ))}
                                </div>
                              )}
                              {res && (
                                <p
                                  className={cn(
                                    'mt-2 break-all font-mono text-[0.72rem]',
                                    res.isError ? 'text-fd-primary' : 'text-(--color-ok)',
                                  )}
                                >
                                  {res.text}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
