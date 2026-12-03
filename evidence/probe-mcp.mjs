/**
 * MCP 探针：直连官方 MCP Server，验证 initialize / tools/list / tools/call。
 * 仅用于 Ant × Semi 对照测试，不写入任何全局配置。
 * 用法：node probe-mcp.mjs antd|semi
 */
import { Client } from '@modelcontextprotocol/client'
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio'
import { writeFileSync } from 'node:fs'

const target = process.argv[2] ?? 'antd'

const SERVERS = {
  antd: {
    label: 'Ant Design MCP (@ant-design/cli@6.7.2)',
    command: 'cmd',
    args: ['/c', 'npx', '-y', '@ant-design/cli@6.7.2', 'mcp'],
    calls: [
      { name: 'antd_list', args: {} },
      { name: 'antd_info', args: { component: 'Table' } },
    ],
  },
  semi: {
    label: 'Semi Design MCP (@douyinfe/semi-mcp@1.0.22)',
    command: 'cmd',
    args: ['/c', 'npx', '-y', '@douyinfe/semi-mcp@1.0.22'],
    calls: [
      { name: 'get_semi_document', args: { componentName: 'Table' } },
    ],
  },
}

const spec = SERVERS[target]
const evidence = {
  target,
  label: spec.label,
  command: `${spec.command} ${spec.args.join(' ')}`,
  startedAt: new Date().toISOString(),
  serverInfo: null,
  capabilities: null,
  instructions: null,
  tools: [],
  calls: [],
  errors: [],
}

const transport = new StdioClientTransport({
  command: spec.command,
  args: spec.args,
  stderr: 'pipe',
})

transport.stderr?.on('data', (d) => {
  const s = String(d).trim()
  if (s) evidence.errors.push({ channel: 'stderr', text: s.slice(0, 500) })
})

const client = new Client({ name: 'antd-semi-lab-probe', version: '0.0.1' }, { capabilities: {} })

try {
  const t0 = Date.now()
  await client.connect(transport)
  evidence.connectMs = Date.now() - t0
  evidence.serverInfo = JSON.stringify(client.getServerVersion?.() ?? null)
  evidence.capabilities = JSON.stringify(client.getServerCapabilities?.() ?? null)
  evidence.instructions = (client.getInstructions?.() ?? '').slice(0, 2000)

  const list = await client.listTools()
  evidence.tools = (list.tools ?? []).map((t) => ({
    name: t.name,
    title: t.title ?? null,
    description: (t.description ?? '').slice(0, 300),
    inputKeys: Object.keys(t.inputSchema?.properties ?? {}),
    required: t.inputSchema?.required ?? [],
  }))

  for (const call of spec.calls) {
    const started = Date.now()
    try {
      const res = await client.callTool({ name: call.name, arguments: call.args })
      const text = (res.content ?? [])
        .filter((c) => c.type === 'text')
        .map((c) => c.text)
        .join('\n')
      evidence.calls.push({
        name: call.name,
        args: call.args,
        ok: !res.isError,
        ms: Date.now() - started,
        bytes: text.length,
        preview: text.slice(0, 1500),
      })
    } catch (err) {
      evidence.calls.push({
        name: call.name,
        args: call.args,
        ok: false,
        ms: Date.now() - started,
        error: String(err?.message ?? err).slice(0, 800),
      })
    }
  }
} catch (err) {
  evidence.fatal = String(err?.stack ?? err).slice(0, 3000)
}

evidence.finishedAt = new Date().toISOString()
try {
  await client.close()
} catch {}

const out = new URL(`./evidence-${target}.json`, import.meta.url)
writeFileSync(out, JSON.stringify(evidence, null, 2), 'utf8')
console.log(JSON.stringify({
  target,
  tools: evidence.tools.length,
  toolNames: evidence.tools.map((t) => t.name),
  calls: evidence.calls.map((c) => ({ n: c.name, ok: c.ok, ms: c.ms, bytes: c.bytes, err: c.error })),
  fatal: evidence.fatal ?? null,
}, null, 2))
