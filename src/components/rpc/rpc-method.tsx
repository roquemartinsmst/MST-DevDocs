import Link from 'next/link';
import { Info } from 'lucide-react';
import { Tab, Tabs } from 'fumadocs-ui/components/tabs';
import { ServerCodeBlock } from 'fumadocs-ui/components/codeblock.rsc';
import { exampleParams, getMethod, methodSlug, rpcMethods, rpcUrl, unavailableMethods } from '@/lib/rpc';
import { TryItPanel } from './try-it';

const themes = { light: 'github-light', dark: 'github-dark-dimmed' } as const;

function examples(name: string) {
  const m = getMethod(name)!;
  const params = exampleParams(m, 'mainnet');
  const url = rpcUrl('mainnet')!;
  const body = JSON.stringify({ jsonrpc: '2.0', id: 1, method: m.name, params });
  const pyParams = JSON.stringify(params).replace(/\btrue\b/g, 'True').replace(/\bfalse\b/g, 'False');
  return {
    curl: `curl -s -X POST ${url} \\\n  -H "Content-Type: application/json" \\\n  -d '${body}'`,
    viem: `import { createPublicClient, http } from 'viem';

const client = createPublicClient({ transport: http('${url}') });

const result = await client.request({
  method: '${m.name}',
  params: ${JSON.stringify(params)},
});
console.log(result);`,
    ethers: `import { JsonRpcProvider } from 'ethers';

const provider = new JsonRpcProvider('${url}');
const result = await provider.send('${m.name}', ${JSON.stringify(params)});
console.log(result);`,
    python: `from web3 import Web3

w3 = Web3(Web3.HTTPProvider("${url}"))
result = w3.provider.make_request("${m.name}", ${pyParams})
print(result["result"])`,
    go: `package main

import (
\t"context"
\t"fmt"

\t"github.com/ethereum/go-ethereum/rpc"
)

func main() {
\tclient, err := rpc.Dial("${url}")
\tif err != nil {
\t\tpanic(err)
\t}
\tvar result any
\terr = client.CallContext(context.Background(), &result, "${m.name}"${params.length ? ', ' + params.map((p) => JSON.stringify(p)).join(', ') : ''})
\tif err != nil {
\t\tpanic(err)
\t}
\tfmt.Println(result)
}`,
  };
}

/** Full reference block for one JSON-RPC method, including a live Try It panel. */
export async function RpcMethod({ name }: { name: string }) {
  const m = getMethod(name);
  if (!m) throw new Error(`Unknown RPC method ${name}`);
  const ex = examples(name);
  return (
    <div className="space-y-6">
      {m.mstNotes && (
        <div className="not-prose flex gap-2.5 rounded-xl border border-fd-primary/25 bg-fd-accent/60 p-3 text-sm">
          <Info className="mt-0.5 size-4 shrink-0 text-fd-primary" />
          <div>
            <p className="font-medium text-fd-accent-foreground">MST behavior</p>
            <p className="mt-0.5 text-fd-foreground/85">{m.mstNotes}</p>
          </div>
        </div>
      )}

      <section>
        <h2 id="parameters">Parameters</h2>
        {m.params.length === 0 ? (
          <p>None.</p>
        ) : (
          <div className="not-prose overflow-x-auto rounded-xl border border-fd-border">
            <table className="w-full text-sm">
              <thead className="bg-fd-muted/60 text-left text-xs text-fd-muted-foreground">
                <tr>
                  <th className="px-3 py-2 font-medium">#</th>
                  <th className="px-3 py-2 font-medium">Name</th>
                  <th className="px-3 py-2 font-medium">Type</th>
                  <th className="px-3 py-2 font-medium">Description</th>
                </tr>
              </thead>
              <tbody>
                {m.params.map((p, i) => (
                  <tr key={p.name} className="border-t border-fd-border align-top">
                    <td className="px-3 py-2.5 font-mono text-xs text-fd-muted-foreground">{i}</td>
                    <td className="px-3 py-2.5 font-mono text-[0.8rem]">
                      {p.name}
                      {!p.required && <span className="ml-1 text-xs text-fd-muted-foreground">(optional)</span>}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-xs text-fd-primary">{p.type}</td>
                    <td className="px-3 py-2.5">{p.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section>
        <h2 id="returns">Returns</h2>
        <p>
          <code>{m.returns.type}</code> — {m.returns.description}
        </p>
      </section>

      <section>
        <h2 id="try-it">Try it</h2>
        <TryItPanel method={m.name} />
      </section>

      <section>
        <h2 id="examples">Request examples</h2>
        <Tabs groupId="code-lang" persist items={['cURL', 'JavaScript (viem)', 'JavaScript (ethers)', 'Python', 'Go']}>
          <Tab value="cURL">
            <ServerCodeBlock code={ex.curl} lang="bash" themes={themes} />
          </Tab>
          <Tab value="JavaScript (viem)">
            <ServerCodeBlock code={ex.viem} lang="ts" themes={themes} />
          </Tab>
          <Tab value="JavaScript (ethers)">
            <ServerCodeBlock code={ex.ethers} lang="ts" themes={themes} />
          </Tab>
          <Tab value="Python">
            <ServerCodeBlock code={ex.python} lang="python" themes={themes} />
          </Tab>
          <Tab value="Go">
            <ServerCodeBlock code={ex.go} lang="go" themes={themes} />
          </Tab>
        </Tabs>
      </section>
    </div>
  );
}

/** Grouped index of every supported method + what is intentionally unavailable. */
export function RpcMethodIndex() {
  const groups = new Map<string, typeof rpcMethods>();
  for (const m of rpcMethods) groups.set(m.category, [...(groups.get(m.category) ?? []), m]);
  return (
    <div className="not-prose my-6 space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        {[...groups.entries()].map(([cat, list]) => (
          <div key={cat} className="rounded-xl border border-fd-border bg-fd-card p-4">
            <p className="eyebrow mb-2">{cat}</p>
            <ul className="space-y-1.5">
              {list.map((m) => (
                <li key={m.name} className="flex items-baseline justify-between gap-3">
                  <Link href={`/docs/reference/json-rpc/${methodSlug(m.name)}`} className="font-mono text-[0.82rem] text-fd-primary hover:underline">
                    {m.name}
                  </Link>
                  {!m.tryIt && <span className="text-[0.65rem] text-fd-muted-foreground">write</span>}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="rounded-xl border border-dashed border-fd-border p-4">
        <p className="eyebrow mb-2">Not available on public RPC</p>
        <ul className="space-y-1.5 text-sm">
          {unavailableMethods.map((u) => (
            <li key={u.pattern}>
              <code className="font-mono text-[0.8rem]">{u.pattern}</code>
              <span className="text-fd-muted-foreground"> — {u.reason}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
