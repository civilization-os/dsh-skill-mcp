import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, writeFile, readFile, mkdir, rm, open, unlink } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { SSEServerTransport } from '@modelcontextprotocol/sdk/server/sse.js'
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js'
import * as McpClient from '@deepseek-ai/dsh-mcp-client'
import { Context } from '@deepseek-ai/cordis'
import Tools from '@deepseek-ai/dsh-tools'
import { NativeToolRegistry } from '@deepseek-ai/dsh-tools/pipeline'
import SystemPrompt from '@deepseek-ai/dsh-system-prompt'
import Skills from '@deepseek-ai/dsh-skill'
import * as FilesystemSkills from '@deepseek-ai/dsh-skill-filesystem'
import * as manager from '../src/index.js'
import * as SseMcpClient from '../src/mcp-sse.js'
import { ExtensionStore } from '../src/store.js'

function ensureExecutor(ctx) {
  ctx.provide('sessionProjections', { register: () => () => {} })
  return async () => {
    if (typeof ctx.tools?.setRoot === 'function' && NativeToolRegistry) {
      ctx.tools.setRoot(new NativeToolRegistry('test'))
    } else if (typeof ctx.tools?.setExecutor === 'function') {
      ctx.tools.setExecutor({
        execute: async (call) => {
          const t = ctx.tools.get(call.name);
          if (!t) return { callId: call.callId, name: call.name, isError: true, error: { message: 'Tool not found' } };
          try {
            const val = await t.execute(call.arguments, { signal: call.signal || AbortSignal.timeout(5000), agent: call.agent });
            const content = t.output?.render ? t.output.render(call.arguments, val) : [{ type: 'text', text: JSON.stringify(val) }];
            return { callId: call.callId, name: call.name, isError: false, value: val, content };
          } catch (err) {
            return { callId: call.callId, name: call.name, isError: true, error: err };
          }
        }
      });
    }
  }
}

async function runToolCall(ctx, callId, name, args, signal = new AbortController().signal) {
  const res = await ctx.tools.execute({
    calls: [{ type: 'tool-call', id: callId, name, arguments: args }],
    signal,
  })
  return res.results?.[0]?.result ?? res
}

async function fixture(t) {
  const directory = await mkdtemp(join(tmpdir(), 'dsh-extensions-'))
  t.after(() => rm(directory, { recursive: true, force: true }))
  const path = join(directory, 'extensions.json')
  await writeFile(path, '[{"insert":[]}]\n')
  return { directory, path, store: new ExtensionStore(path) }
}

test('new sources remain disabled and survive a new store instance', async t => {
  const { directory, path, store } = await fixture(t)
  await store.addSkill('notes', directory)
  assert.equal((await new ExtensionStore(path).read())[0].disabled, true)
  await store.setEnabled('notes', true)
  assert.equal((await store.read())[0].disabled, false)
  await store.setEnabled('notes', false)
  assert.equal((await store.read())[0].disabled, true)
})

test('invalid additions and missing ids preserve existing configuration', async t => {
  const { directory, path, store } = await fixture(t)
  await store.addSkill('notes', directory)
  const original = await readFile(path, 'utf8')
  await assert.rejects(store.addSkill('notes', directory), /already exists/)
  await assert.rejects(store.addSkill('../escape', directory), /Id must/)
  await assert.rejects(store.addSkill('relative', './skills'), /absolute/)
  await assert.rejects(store.setEnabled('missing', true), /Unknown/)
  assert.equal(await readFile(path, 'utf8'), original)
})

test('managed sources and MCP servers can be edited and removed', async t => {
  const { directory, store } = await fixture(t)
  const other = join(directory, 'other')
  await mkdir(other)
  await store.addSkill('notes', directory)
  await store.updateSkillSource('notes', other)
  assert.equal((await store.read())[0].config.customSkillDirs[0], other)
  await store.addMcp('demo', { transport: 'stdio', command: 'node', args: ['old.js'] })
  await store.setEnabled('demo', true)
  await store.updateMcp('demo', { transport: 'streamable-http', url: 'http://localhost:9000/mcp' })
  const mcp = (await store.read()).find(row => row.id === 'demo')
  assert.equal(mcp.disabled, false)
  assert.equal(mcp.config.transport, 'streamable-http')
  await store.updateMcp('demo', { transport: 'sse', url: 'http://localhost:9000/sse' })
  const sse = (await store.read()).find(row => row.id === 'demo')
  assert.equal(sse.disabled, false)
  assert.equal(sse.name, '@civilization/deepseek-harness-skill-mcp/mcp-sse')
  assert.equal(sse.config.transport, 'sse')
  await store.remove('notes')
  assert.deepEqual((await store.read()).map(row => row.id), ['demo'])
  await assert.rejects(store.remove('missing'), /Unknown/)
})

test('MCP transport validation rejects credential-bearing URLs and malformed config', async t => {
  const { store } = await fixture(t)
  await assert.rejects(store.addMcp('bad', { transport: 'other' }))
  await assert.rejects(store.addMcp('bad', { transport: 'streamable-http', url: 'https://host/mcp?token=secret' }), /without credentials/)
  await assert.rejects(store.addMcp('bad', { transport: 'sse', url: 'https://host/sse#token' }), /without credentials/)
  await assert.rejects(store.addMcp('bad', { transport: 'stdio', command: 'node', env: { TOKEN: 'secret' } }), /does not accept/)
  await store.addMcp('demo', { transport: 'stdio', command: 'node', args: ['server.js'] })
  await store.addMcp('windows', { transport: 'stdio', command: String.raw`C:\\Tools\\mcp.cmd` })
  await store.addMcp('remote', { transport: 'streamable-http', url: 'http://localhost:9000/mcp' })
  await store.addMcp('legacy', { transport: 'sse', url: 'http://localhost:9000/sse' })
  const rows = await store.read()
  assert.equal(rows.find(row => row.id === 'windows').config.command, String.raw`C:\Tools\mcp.cmd`)
  assert.equal(rows.every(row => row.config.failOnStartupError === false), true)
  assert.equal(rows.find(row => row.id === 'legacy').name, '@civilization/deepseek-harness-skill-mcp/mcp-sse')
  assert.deepEqual(rows.map(row => row.disabled), [true, true, true, true])
})

test('MCP reconnectInterval configures infinite retry with bounded delay and clamps threshold', async t => {
  const { store } = await fixture(t)
  await store.addMcp('default-mcp', { transport: 'streamable-http', url: 'http://localhost:9000/mcp' })
  await store.addMcp('custom-mcp', { transport: 'stdio', command: 'node', reconnectInterval: 15 })
  await store.addMcp('min-mcp', { transport: 'streamable-http', url: 'http://localhost:9000/min', reconnectInterval: 1 })
  await store.addMcp('max-mcp', { transport: 'sse', url: 'http://localhost:9000/sse', reconnectInterval: 100 })

  const rows = await store.read()
  const def = rows.find(r => r.id === 'default-mcp')
  const custom = rows.find(r => r.id === 'custom-mcp')
  const min = rows.find(r => r.id === 'min-mcp')
  const max = rows.find(r => r.id === 'max-mcp')

  assert.equal(def.config.reconnect.maxDelayMs, 7000)
  assert.equal(def.config.reconnect.maxAttempts, Number.MAX_SAFE_INTEGER)
  assert.equal(custom.config.reconnect.maxDelayMs, 15000)
  assert.equal(custom.config.reconnect.maxAttempts, Number.MAX_SAFE_INTEGER)
  assert.equal(min.config.reconnect.maxDelayMs, 3000)
  assert.equal(max.config.reconnect.maxDelayMs, 60000)
})

test('strict MCP startup settings migrate to non-fatal startup', async t => {
  const { path, store } = await fixture(t)
  await store.addMcp('offline', { transport: 'streamable-http', url: 'http://127.0.0.1:1/mcp' })
  const strict = (await readFile(path, 'utf8')).replace('failOnStartupError: false', 'failOnStartupError: true')
  await writeFile(path, strict)
  await store.ensureNonFatalMcpStartup()
  assert.equal((await store.read())[0].config.failOnStartupError, false)
})

test('an existing writer lock refuses a competing write without changing the patch', async t => {
  const { path, store } = await fixture(t)
  const lock = await open(`${path}.lock`, 'wx')
  try {
    await assert.rejects(store.addMcp('demo', { transport: 'stdio', command: 'node' }), { code: 'EEXIST' })
    assert.deepEqual(await store.read(), [])
  } finally { await lock.close(); await unlink(`${path}.lock`) }
  await store.addMcp('demo', { transport: 'stdio', command: 'node' })
})

test('writes preserve the manager registration in a live profile patch', async t => {
  const { path, store } = await fixture(t)
  const manager = {
    id: 'extension-manager',
    name: new URL('../src/index.js', import.meta.url).href,
    config: { patchPath: path },
  }
  await writeFile(path, `${JSON.stringify([{ insert: [manager] }])}\n`)
  await store.addMcp('demo', { transport: 'stdio', command: 'node' })
  const document = JSON.parse(await readFile(path, 'utf8'))
  assert.deepEqual(document[0].insert[0], manager)
  assert.equal((await store.read())[0].id, 'demo')
})

test('writes a managed YAML block without changing other profile content', async t => {
  const { directory, path, store } = await fixture(t)
  const original = '# Your patch\n- insert:\n    - id: unrelated\n      name: example-plugin\n      config:\n        value: !!js ctx.example\n'
  await writeFile(path, original)
  await store.addSkill('notes', directory)
  const written = await readFile(path, 'utf8')
  assert.equal(written.startsWith(original.trimEnd()), true)
  assert.match(written, /# dsh-skill-mcp:managed-start/)
  assert.match(written, /name: ["']@deepseek-ai\/dsh-skill-filesystem["']/)
  await store.setEnabled('notes', true)
  const updated = await readFile(path, 'utf8')
  assert.equal(updated.match(/dsh-skill-mcp:managed-start/g).length, 1)
  assert.match(updated, /disabled: false/)
  assert.match(updated, /value: !!js ctx\.example/)
})

test('cancellation and corrupted persisted state never overwrite the patch', async t => {
  const { path, store } = await fixture(t)
  await assert.rejects(store.addMcp('demo', { transport: 'stdio', command: 'node' }, AbortSignal.abort()))
  const corrupted = '# dsh-skill-mcp:managed-start\n- insert: nope\n# dsh-skill-mcp:managed-end\n'
  await writeFile(path, corrupted)
  await assert.rejects(store.setEnabled('demo', true), /managed insert/)
  assert.equal(await readFile(path, 'utf8'), corrupted)
})

test('real Cordis tool dispatch persists configuration and unregisters on disposal', async t => {
  const { directory, path } = await fixture(t)
  const ctx = new Context()
  t.after(() => ctx.fiber.dispose())
  const setupRoot = ensureExecutor(ctx)
  await ctx.use(SystemPrompt)
  await ctx.use(Tools)
  await ctx.use(Skills)
  await setupRoot()
  const fiber = ctx.use(manager, { patchPath: path })
  await fiber
  const call = (name, args) => runToolCall(ctx, name, name, args)
  const added = await call('extensions_add_skill', { id: 'notes', directory })
  assert.equal(added.isError, false, JSON.stringify(added))
  const listed = await call('extensions_list', {})
  assert.equal(listed.isError, false, JSON.stringify(listed))
  assert.equal(listed.value.extensions[0].enabled, false)
  const invalid = await call('extensions_set_enabled', { id: 'notes', enabled: 'yes' })
  assert.equal(invalid.isError, true)
  await fiber.dispose()
  assert.equal(ctx.tools.getAll().some(tool => tool.name.startsWith('extensions_')), false)
})

test('a saved skill source loads through the real filesystem provider and inspection tool', async t => {
  const { directory, path, store } = await fixture(t)
  const skillDir = join(directory, 'demo-skill')
  await mkdir(skillDir)
  await writeFile(join(skillDir, 'SKILL.md'), '---\nname: demo-skill\ndescription: Example instructions.\n---\nUse the example.\n')
  await store.addSkill('notes', directory)
  await store.setEnabled('notes', true)
  const [row] = await store.read()
  const ctx = new Context()
  t.after(() => ctx.fiber.dispose())
  const setupRoot = ensureExecutor(ctx)
  await ctx.use(SystemPrompt)
  await ctx.use(Tools)
  await ctx.use(Skills)
  await setupRoot()
  await ctx.use(FilesystemSkills, { ...row.config, watch: false })
  await ctx.use(manager, { patchPath: path })
  const result = await runToolCall(ctx, 'inspect', 'extensions_inspect', { cwd: directory })
  assert.equal(result.isError, false, JSON.stringify(result))
  assert.equal(result.value.skills.complete, true)
  assert.equal(result.value.skills.skills[0].name, 'demo-skill')
  assert.deepEqual(result.value.mcpTools, [])
})

test('saved HTTP MCP configuration discovers tools and removes them on unload', { timeout: 15000 }, async t => {
  const { store } = await fixture(t)
  const cleanup = []
  const server = createServer((request, response) => {
    const mcp = new McpServer({ name: 'fixture', version: '1.0.0' })
    mcp.registerTool('ping', { inputSchema: {} }, async () => ({ content: [{ type: 'text', text: 'pong' }] }))
    const transport = new StreamableHTTPServerTransport({})
    cleanup.push(() => mcp.close())
    mcp.connect(transport).then(() => transport.handleRequest(request, response)).catch(error => {
      response.writeHead(500).end(String(error))
    })
  })
  const ctx = new Context()
  t.after(async () => {
    await ctx.fiber.dispose()
    await Promise.all(cleanup.map(close => close()))
    await new Promise((resolve, reject) => {
      server.close(error => error ? reject(error) : resolve())
      server.closeAllConnections()
    })
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  await store.addMcp('probe', { transport: 'streamable-http', url: `http://127.0.0.1:${server.address().port}/mcp`, reconnect: { enabled: false } })
  await store.setEnabled('probe', true)
  const [row] = await store.read()
  const setupRoot = ensureExecutor(ctx)
  await ctx.use(SystemPrompt)
  await ctx.use(Tools)
  await setupRoot()
  const fiber = ctx.use(McpClient, row.config)
  await fiber
  assert.equal(ctx.tools.getAll().some(tool => tool.name === 'mcp__probe__ping'), true)
  const result = await runToolCall(ctx, 'ping', 'mcp__probe__ping', {}, AbortSignal.timeout(5000))
  assert.equal(result.isError, false, JSON.stringify(result))
  assert.match(JSON.stringify(result.content), /pong/)
  await fiber.dispose()
  assert.equal(ctx.tools.getAll().some(tool => tool.name === 'mcp__probe__ping'), false)
})

test('saved legacy SSE MCP configuration discovers tools and removes them on unload', { timeout: 15000 }, async t => {
  const { store } = await fixture(t)
  const transports = new Map()
  const mcpServers = new Set()
  const server = createServer(async (request, response) => {
    const url = new URL(request.url, 'http://localhost')
    try {
      if (request.method === 'GET' && url.pathname === '/sse') {
        const mcp = new McpServer({ name: 'legacy-fixture', version: '1.0.0' })
        mcp.registerTool('ping', { inputSchema: {} }, async () => ({ content: [{ type: 'text', text: 'pong' }] }))
        const transport = new SSEServerTransport('/messages', response)
        transports.set(transport.sessionId, transport)
        mcpServers.add(mcp)
        transport.onclose = () => {
          transports.delete(transport.sessionId)
          mcpServers.delete(mcp)
        }
        await mcp.connect(transport)
        return
      }
      if (request.method === 'POST' && url.pathname === '/messages') {
        const transport = transports.get(url.searchParams.get('sessionId'))
        if (!transport) return response.writeHead(404).end()
        await transport.handlePostMessage(request, response)
        return
      }
      response.writeHead(404).end()
    } catch (error) {
      if (!response.headersSent) response.writeHead(500).end(String(error))
    }
  })
  const ctx = new Context()
  t.after(async () => {
    await ctx.fiber.dispose()
    await Promise.all([...mcpServers].map(mcp => mcp.close()))
    await new Promise((resolve, reject) => {
      server.close(error => error ? reject(error) : resolve())
      server.closeAllConnections()
    })
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  await store.addMcp('legacy', { transport: 'sse', url: `http://127.0.0.1:${server.address().port}/sse` })
  await store.setEnabled('legacy', true)
  const [row] = await store.read()
  assert.equal(row.name, '@civilization/deepseek-harness-skill-mcp/mcp-sse')
  row.config.failOnStartupError = true
  const setupRoot = ensureExecutor(ctx)
  await ctx.use(SystemPrompt)
  await ctx.use(Tools)
  await setupRoot()
  const fiber = ctx.use(SseMcpClient, row.config)
  await fiber
  assert.equal(ctx.tools.getAll().some(tool => tool.name === 'mcp__legacy__ping'), true)
  const result = await runToolCall(ctx, 'ping', 'mcp__legacy__ping', {}, AbortSignal.timeout(5000))
  assert.equal(result.isError, false, JSON.stringify(result))
  assert.match(JSON.stringify(result.content), /pong/)
  await fiber.dispose()
  assert.equal(ctx.tools.getAll().some(tool => tool.name === 'mcp__legacy__ping'), false)
})

test('an unavailable HTTP MCP server does not reject plugin startup', { timeout: 15000 }, async t => {
  const { store } = await fixture(t)
  const server = createServer((_request, response) => response.writeHead(503).end())
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => new Promise((resolve, reject) => {
    server.close(error => error ? reject(error) : resolve())
    server.closeAllConnections()
  }))
  await store.addMcp('offline', {
    transport: 'streamable-http', url: `http://127.0.0.1:${server.address().port}/mcp`, reconnect: { enabled: false },
  })
  await store.setEnabled('offline', true)
  const [row] = await store.read()
  const ctx = new Context()
  t.after(() => ctx.fiber.dispose())
  const setupRoot = ensureExecutor(ctx)
  await ctx.use(SystemPrompt)
  await ctx.use(Tools)
  await setupRoot()
  const fiber = ctx.use(McpClient, row.config)
  await assert.doesNotReject(async () => { await fiber })
  assert.equal(ctx.tools.getAll().some(tool => tool.name.startsWith('mcp__offline__')), false)
})

test('manager registers /extensions once through connection RPC without colliding with webServer and resolves profileContext.patchPath', async t => {
  const { directory, path } = await fixture(t)
  const ctx = new Context()
  t.after(() => ctx.fiber.dispose())
  const setupRoot = ensureExecutor(ctx)
  ctx.provide('profileContext', { name: 'desktop', dir: directory, patchPath: path })

  // Mirror DSH 0.4.x WebServer: duplicate prefix routes throw, and connection.rpc.handle registers on webServer.
  const prefixRoutes = new Map()
  const webServer = {
    register(route) {
      if (route.kind === 'prefix') {
        if (prefixRoutes.has(route.path)) throw new Error(`webserver: duplicate prefix route "${route.path}"`)
        prefixRoutes.set(route.path, route)
        return () => prefixRoutes.delete(route.path)
      }
      return () => {}
    },
  }
  let rpcHandler
  const connection = {
    rpc: {
      handle(channel, handler) {
        rpcHandler = handler
        return webServer.register({ kind: 'prefix', path: channel, handler })
      },
    },
  }
  ctx.provide('webServer', webServer)
  ctx.provide('connection', connection)

  await ctx.use(SystemPrompt)
  await ctx.use(Tools)
  await ctx.use(Skills)
  await setupRoot()

  // Omit patchPath in config so manager must pick up profileContext.patchPath.
  const fiber = ctx.use(manager, {})
  await assert.doesNotReject(async () => { await fiber })
  assert.equal(prefixRoutes.has('/extensions'), true)
  assert.equal(typeof rpcHandler, 'function')

  const added = await runToolCall(ctx, 'add', 'extensions_add_skill', { id: 'profile-notes', directory })
  assert.equal(added.isError, false, JSON.stringify(added))
  assert.equal(added.value.patchPath, path)
  const rpcList = await rpcHandler('list', {})
  assert.equal(rpcList.ok, true)
  assert.equal(rpcList.value.sources[0].id, 'profile-notes')
})
