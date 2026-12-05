'use client';

import { Bot, Download, FileText, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Modal } from '@/components/ui/modal';
import { CopyButton } from '@/components/ui/copy-button';
import { cn } from '@/lib/cn';
import { external, siteUrl } from '@/lib/shared';
import { track } from '@/lib/analytics';

const MCP = external.mcp;

const tools = [
  {
    id: 'claude',
    name: 'Claude Code',
    file: 'Terminal',
    code: `claude mcp add --transport sse mst-docs ${MCP}`,
    lang: 'bash',
  },
  {
    id: 'cursor',
    name: 'Cursor',
    file: '.cursor/mcp.json',
    code: JSON.stringify({ mcpServers: { 'mst-docs': { url: MCP } } }, null, 2),
    lang: 'json',
  },
  {
    id: 'vscode',
    name: 'VS Code',
    file: '.vscode/mcp.json',
    code: JSON.stringify({ servers: { 'mst-docs': { type: 'sse', url: MCP } } }, null, 2),
    lang: 'json',
  },
  {
    id: 'windsurf',
    name: 'Windsurf',
    file: '~/.codeium/windsurf/mcp_config.json',
    code: JSON.stringify({ mcpServers: { 'mst-docs': { serverUrl: MCP } } }, null, 2),
    lang: 'json',
  },
] as const;

export function ConnectAIToolsPanel() {
  const [active, setActive] = useState<(typeof tools)[number]['id']>('claude');
  const tool = tools.find((t) => t.id === active)!;
  const llms = `${siteUrl}/llms.txt`;
  return (
    <div className="space-y-5">
      <div className="grid gap-2 sm:grid-cols-3">
        <div className="rounded-xl border border-fd-border p-3">
          <FileText className="size-4 text-fd-primary" />
          <p className="mt-2 text-sm font-medium">/llms.txt</p>
          <p className="text-xs text-fd-muted-foreground">Index of every page for LLMs.</p>
          <div className="mt-2 flex items-center gap-1">
            <code className="truncate font-mono text-[0.7rem]">{llms}</code>
            <CopyButton value={llms} label="llms.txt URL" event="Copy llms.txt" />
          </div>
        </div>
        <div className="rounded-xl border border-fd-border p-3">
          <Sparkles className="size-4 text-fd-primary" />
          <p className="mt-2 text-sm font-medium">.md on any page</p>
          <p className="text-xs text-fd-muted-foreground">
            Append <code>.md</code> to a docs URL for raw Markdown.
          </p>
        </div>
        <a
          href="/skill-packs/mst.cursorrules"
          download
          onClick={() => track('Download skill pack', { format: 'cursorrules' })}
          className="rounded-xl border border-fd-border p-3 transition-colors hover:border-fd-primary/40 hover:bg-fd-accent"
        >
          <Download className="size-4 text-fd-primary" />
          <p className="mt-2 text-sm font-medium">Agent Skill Pack</p>
          <p className="text-xs text-fd-muted-foreground">.cursorrules with MST network rules.</p>
        </a>
      </div>

      <div>
        <p className="eyebrow mb-2">Connect the MST docs MCP server</p>
        <div role="tablist" className="flex flex-wrap gap-1 rounded-lg bg-fd-muted p-1">
          {tools.map((t) => (
            <button
              key={t.id}
              role="tab"
              type="button"
              aria-selected={t.id === active}
              onClick={() => setActive(t.id)}
              className={cn(
                'rounded-md px-3 py-1.5 text-sm transition-colors',
                t.id === active ? 'bg-fd-background font-medium shadow-sm' : 'text-fd-muted-foreground hover:text-fd-foreground',
              )}
            >
              {t.name}
            </button>
          ))}
        </div>
        <div className="mt-3 overflow-hidden rounded-xl border border-fd-border">
          <div className="flex items-center justify-between border-b border-fd-border bg-fd-muted/60 px-3 py-1.5">
            <span className="font-mono text-xs text-fd-muted-foreground">{tool.file}</span>
            <CopyButton value={tool.code} label={`${tool.name} config`} event="Copy AI IDE config" showLabel />
          </div>
          <pre className="overflow-x-auto bg-fd-background p-3 font-mono text-[0.78rem] leading-relaxed">{tool.code}</pre>
        </div>
        <p className="mt-2 text-xs text-fd-muted-foreground">
          The server uses OAuth — your client will open a browser window to authorize on first use. It gives the
          assistant search and retrieval over the MST documentation.
        </p>
      </div>
    </div>
  );
}

export function ConnectAIToolsButton({ compact }: { compact?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-fd-border px-2.5 py-1.5 text-sm text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-accent-foreground"
        title="Connect AI tools"
      >
        <Bot className="size-4" />
        {!compact && <span className="max-xl:hidden">Connect AI</span>}
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Connect AI tools to MST docs"
        description="Give Claude, Cursor, VS Code or Windsurf grounded context about MST."
        wide
      >
        <ConnectAIToolsPanel />
      </Modal>
    </>
  );
}
