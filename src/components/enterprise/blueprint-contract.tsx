import Link from 'next/link';
import { FileCode, Play } from 'lucide-react';
import { getSolidityExample } from '@/lib/solidity-examples';
import { CopyButton } from '@/components/ui/copy-button';

/** Displays the starter Solidity template for a blueprint and links directly to the Solidity Playground. */
export function BlueprintContract({ id }: { id: string }) {
  const ex = getSolidityExample(id);
  return (
    <div className="not-prose my-5 overflow-hidden rounded-lg border border-fd-border bg-fd-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-fd-border bg-fd-background px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <FileCode className="size-4 text-fd-primary" />
          <span className="font-mono text-xs font-semibold">contracts/{ex.fileName}</span>
          <span className="rounded border border-fd-border px-1.5 py-0.5 font-mono text-[0.68rem] text-fd-muted-foreground">
            solc {ex.version} · {ex.evmVersion}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <CopyButton value={ex.code} label={ex.fileName} showLabel />
          <Link
            href={`/docs/tools/solidity-playground?example=${ex.id}`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-fd-primary px-3 py-1 text-xs font-medium text-fd-primary-foreground transition-colors hover:bg-fd-primary/90"
          >
            <Play className="size-3" /> Open in Playground
          </Link>
        </div>
      </div>
      <pre className="max-h-96 overflow-auto p-4 font-mono text-[0.78rem] leading-6">
        <code>{ex.code.trimEnd()}</code>
      </pre>
    </div>
  );
}
