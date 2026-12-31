/** Plugin tool discovery, classification, and execution takeover management. */

/**
 * Tool names shipped by the Harness runtime itself, verified against
 * `docs/tool-catalog.md` of DSH 0.4.1-alpha.1 (while retaining 0.3.x names for
 * backward compatibility). Core tools are listed, grouped as `Builtin`, and
 * protected from execution takeover, so a stale entry here is a correctness bug
 * rather than cosmetics: unknown core tools would be labelled as plugins and
 * become disableable. Refresh this set when a Harness release adds or renames a
 * bundled tool.
 */
const builtinToolNames = new Set([
  // Interaction, planning, deliverables, todo
  'ask_user_question', 'exit_plan_mode', 'present', 'todo_write',
  // Filesystem & search
  'read', 'read_image', 'write', 'edit', 'apply_patch', 'str_replace_editor', 'glob', 'grep',
  // Shell & background jobs
  'bash', 'pwsh', 'job_list', 'job_output', 'job_kill',
  // Skills, workspace, goals, web
  'skill', 'load_workspace_dependencies',
  'create_goal', 'get_goal', 'update_goal',
  'web_fetch', 'web_search',
  // Subagents & agent team
  'subagent', 'subagent_fork', 'subagent_oar',
  'list_agents', 'list_subagent_models', 'send_message', 'interrupt_agent', 'wait_agent',
  'team_task_create', 'team_task_list', 'team_task_get', 'team_task_update',
  // Schedule (0.4.x + 0.3.x legacy names)
  'schedule_create', 'schedule_edit', 'schedule_list', 'schedule_view',
  'schedule_delete', 'schedule_update',
  // Cordis, plugins, execution hosts, MCP resources
  'cordis_inspect', 'cordis_inspect_list', 'cordis_inspect_query',
  'plugin_manager', 'plugin_market', 'list_host', 'change_host',
  'list_mcp_resources', 'list_mcp_resource_templates', 'read_mcp_resource',
  // Computer use, document, LSP, session query/control, terminal, worktree
  'cua', 'cua_run_code',
  'document_render', 'document_convert', 'document_recalculate',
  'lsp',
  'list_workspace', 'list_session', 'session_send_message',
  'session_search', 'session_trace', 'session_event_search', 'session_event_trace', 'session_event_read',
  'terminal_open', 'terminal_send', 'terminal_read', 'terminal_signal', 'terminal_close', 'terminal_list',
  'user_terminal_list', 'user_terminal_read',
  'enter_worktree', 'exit_worktree',
])

/**
 * Infer the plugin or category group for a given tool name.
 * @param {string} toolName
 * @returns {{ id: string, name: string, isPlugin: boolean }}
 */
export function classifyTool(toolName) {
  if (toolName.startsWith('mcp__')) {
    const parts = toolName.split('__')
    const serverName = parts[1] || 'unknown'
    return {
      id: `mcp-${serverName}`,
      name: `MCP 服务: ${serverName}`,
      isPlugin: true,
    }
  }

  if (toolName.startsWith('session_') && toolName.includes('autotask')) {
    return {
      id: 'dsh-autotask',
      name: '自动任务巡检 (dsh-autotask)',
      isPlugin: true,
    }
  }

  if (toolName.startsWith('drawio_') || toolName.startsWith('drawio-')) {
    return {
      id: 'dsh-drawio',
      name: 'Draw.io 架构绘图 (dsh-drawio)',
      isPlugin: true,
    }
  }

  if (toolName.startsWith('browser_') || toolName.startsWith('playwright_')) {
    return {
      id: 'dsh-playwright',
      name: '浏览器自动化 (dsh-playwright)',
      isPlugin: true,
    }
  }

  if (toolName.startsWith('stagehand_')) {
    return {
      id: 'dsh-browser-use',
      name: '浏览器操作 (dsh-browser-use)',
      isPlugin: true,
    }
  }

  if (toolName.startsWith('im_')) {
    return {
      id: 'dsh-im',
      name: 'IM 渠道 (dsh-im)',
      isPlugin: true,
    }
  }

  if (toolName.startsWith('workspace_')) {
    return {
      id: 'dsh-workspace-files',
      name: '工作区文件管理 (dsh-workspace-files)',
      isPlugin: true,
    }
  }

  if (toolName.startsWith('process_')) {
    return {
      id: 'dsh-process-manager',
      name: '系统进程管理 (dsh-process-manager)',
      isPlugin: true,
    }
  }

  if (toolName.startsWith('extensions_')) {
    return {
      id: 'dsh-skill-mcp',
      name: '扩展与工具管理 (dsh-skill-mcp)',
      isPlugin: true,
    }
  }

  if (builtinToolNames.has(toolName)) {
    return {
      id: 'builtin',
      name: '系统核心工具 (Builtin)',
      isPlugin: false,
    }
  }

  // Fallback for custom user plugins
  const prefix = toolName.split('_')[0]
  return {
    id: prefix ? `plugin-${prefix}` : 'other-plugins',
    name: prefix ? `扩展插件 (${prefix})` : '其他插件工具',
    isPlugin: true,
  }
}

/**
 * Read visible tool definitions across DSH 0.2.x (`schemas`), 0.3.x/0.4.x
 * native roots (`getAll`), and 0.4.x PTC scopes where `getAll(agent)` exposes
 * only `run_code` while global/scoped registrations remain readable through
 * the unscoped host root and `getRegistration(name, scope)`.
 * @param {import('@deepseek-ai/cordis').Context} ctx
 * @param {unknown} [scope]
 */
export function readToolDefinitions(ctx, scope) {
  if (!ctx?.tools) return []
  try {
    if (typeof ctx.tools.schemas === 'function') return ctx.tools.schemas(scope)
    if (typeof ctx.tools.getAll === 'function') {
      const scoped = ctx.tools.getAll(scope)
      // In DSH 0.4.x PTC mode (default Agent Mode), an Agent scope's root
      // returns only `run_code`. Fall back to the unscoped host view and
      // reconcile against `getRegistration(name, scope)` so restrictions stay respected.
      if (scope !== undefined && (scoped.length === 0 || scoped.every(tool => tool.name === 'run_code'))) {
        try {
          const hostTools = ctx.tools.getAll()
          if (hostTools.length > 0 && !hostTools.every(tool => tool.name === 'run_code')) {
            if (typeof ctx.tools.getRegistration === 'function') {
              const resolved = []
              for (const tool of hostTools) {
                try {
                  const visible = ctx.tools.getRegistration(tool.name, scope)
                  if (visible !== undefined) resolved.push(visible)
                } catch {
                  // Ignore ambiguous/inaccessible candidate in scoped probe.
                }
              }
              return resolved
            }
            return hostTools
          }
        } catch {
          // Host root unavailable; keep scoped result.
        }
      }
      return scoped
    }
  } catch {}
  return []
}

/**
 * Describe all registered tools and aggregate them by category/plugin.
 * @param {import('@deepseek-ai/cordis').Context} ctx
 * @param {{ disabledTools?: string[] }} catalogConfig
 */
export function buildToolCatalog(ctx, catalogConfig = {}) {
  const disabledSet = new Set(catalogConfig.disabledTools || [])
  const schemas = readToolDefinitions(ctx)

  const tools = schemas.map(schema => {
    const classification = classifyTool(schema.name)
    const enabled = !disabledSet.has(schema.name)
    return {
      name: schema.name,
      description: schema.description || '',
      parameters: schema.parameters || {},
      groupId: classification.id,
      groupName: classification.name,
      isPlugin: classification.isPlugin,
      enabled,
      // Takeover targets plugin-registered tools only: disabling a bundled core
      // tool from this panel could leave the agent unable to read or edit files.
      canToggle: classification.isPlugin && schema.name !== 'run_code' && !schema.name.startsWith('extensions_catalog_'),
    }
  })

  // Group by category
  const groupsMap = new Map()
  for (const tool of tools) {
    if (!groupsMap.has(tool.groupId)) {
      groupsMap.set(tool.groupId, {
        id: tool.groupId,
        name: tool.groupName,
        isPlugin: tool.isPlugin,
        tools: [],
        total: 0,
        enabledCount: 0,
      })
    }
    const group = groupsMap.get(tool.groupId)
    group.tools.push(tool)
    group.total++
    if (tool.enabled) group.enabledCount++
  }

  const groups = Array.from(groupsMap.values()).sort((a, b) => {
    if (a.isPlugin && !b.isPlugin) return -1
    if (!a.isPlugin && b.isPlugin) return 1
    return a.name.localeCompare(b.name)
  })

  return {
    tools,
    groups,
    disabledTools: Array.from(disabledSet),
    summary: {
      total: tools.length,
      enabled: tools.filter(t => t.enabled).length,
      disabled: tools.filter(t => !t.enabled).length,
      pluginCount: groups.filter(g => g.isPlugin).length,
    },
  }
}
