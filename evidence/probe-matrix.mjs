/**
 * MCP 全矩阵探针：逐个工具调用，记录输入、耗时、返回字节数、前 800 字预览与错误。
 * 输出 evidence-matrix-<target>.json，供对照报告引用。
 */
import { Client } from '@modelcontextprotocol/client'
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio'
import { writeFileSync } from 'node:fs'

const target = process.argv[2] ?? 'antd'

const SPEC = {
  antd: {
    label: 'Ant Design MCP',
    command: 'cmd',
    args: ['/c', 'npx', '-y', '@ant-design/cli@6.7.2', 'mcp'],
    steps: [
      ['antd_list', {}],
      ['antd_info', { component: 'Table' }],
      ['antd_doc', { component: 'Table' }],
      ['antd_demo', { component: 'Table' }],
      ['antd_token', {}],
      ['antd_token', { component: 'Button' }],
      ['antd_design_md', {}],
      ['antd_semantic', { component: 'Button' }],
      ['antd_changelog', { component: 'Table' }],
      ['antd_info', { component: 'DefinitelyNotAComponent' }],
    ],
  },
  semi: {
    label: 'Semi Design MCP',
    command: 'cmd',
    args: ['/c', 'npx', '-y', '@douyinfe/semi-mcp@1.0.22'],
    steps: [
      ['get_semi_document', { componentName: 'Table' }],
      ['get_semi_document', { componentName: 'Table', version: '2.105.2' }],
      ['get_semi_document', { componentName: 'Table', version: '2.90.2' }],
      ['get_semi_code_block', { componentName: 'Table', codeBlockIndex: 1 }],
      ['get_component_file_list', { componentName: 'Table' }],
      ['get_file_code', { filePath: '@douyinfe/semi-ui/table/index.tsx' }],
      ['get_function_code', { filePath: '@douyinfe/semi-ui/table/foundation.ts', functionName: 'createTableState' }],
      ['get_semi_document', { componentName: 'DefinitelyNotAComponent' }],
      ['get_file_code', { filePath: 'not/a/valid/path.tsx' }],
    ],
  },
}

const spec = SPEC[target]
const evidence = {
  target,
  label: spec.label,
  command: `${spec.command} ${spec.args.join(' ')}`,
  startedAt: new Date().toISOString(),
  tools: [],
  calls: [],
  stderr: [],
}

const transport = new StdioClientTransport({ command: spec.command, args: spec.args, stderr: 'pipe' })
transport.stderr?.on('data', (d) => {
  const s = String(d).trim()
  if (s) evidence.stderr.push(s.slice(0, 400))
})

const client = new Client({ name: 'antd-semi-lab', version: '0.0.1' }, { capabilities: {} })

const callTool = async (name, args) => {
  const t0 = Date.now()
  try {
    const res = await client.callTool({ name, arguments: args })
    const text = (res.content ?? []).filter((c) => c.type === 'text').map((c) => c.text).join('\n')
    const rec = {
      name,
      args,
      ok: !res.isError,
      ms: Date.now() - t0,
      bytes: text.length,
      preview: text.slice(0, 800),
      raw: text,
    }
    evidence.calls.push(rec)
    return rec
  } catch (err) {
    const rec = {
      name,
      args,
      ok: false,
      ms: Date.now() - t0,
      error: String(err?.message ?? err).slice(0, 1000),
      raw: '',
    }
    evidence.calls.push(rec)
    return rec
  }
}

try {
  await client.connect(transport)
  const list = await client.listTools()
  evidence.serverInfo = JSON.stringify(client.getServerVersion?.() ?? null)
  evidence.tools = (list.tools ?? []).map((t) => ({
    name: t.name,
    description: (t.description ?? '').slice(0, 200),
    keys: Object.keys(t.inputSchema?.properties ?? {}),
    required: t.inputSchema?.required ?? [],
  }))
  for (const [name, args] of spec.steps) await callTool(name, args)
  if (spec.after) await spec.after(evidence.calls, callTool)
} catch (err) {
  evidence.fatal = String(err?.stack ?? err).slice(0, 3000)
}

evidence.finishedAt = new Date().toISOString()
for (const c of evidence.calls) delete c.raw
try { await client.close() } catch {}

writeFileSync(new URL(`./evidence-matrix-${target}.json`, import.meta.url), JSON.stringify(evidence, null, 2), 'utf8')
console.log(JSON.stringify({
  target,
  serverInfo: evidence.serverInfo,
  tools: evidence.tools.length,
  calls: evidence.calls.map((c) => ({ n: c.name, ok: c.ok, ms: c.ms, bytes: c.bytes, err: c.error?.slice(0, 120) })),
  fatal: evidence.fatal ?? null,
}, null, 2))
