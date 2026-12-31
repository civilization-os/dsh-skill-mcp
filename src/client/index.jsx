/** Minimal, refined Skill and MCP management panel registered via public Slots and Connection services. */
import { useEffect, useId, useRef, useState } from 'react'
import { ExtensionsController, refreshesSlashCatalog } from './controller.js'
import { zh, en } from './locales.js'
import css from './styles.css'

export const inject = ['slots', 'locale', 'connection']
const namespace = 'settings.extension-manager'
const settingsPollIntervalMs = 3000

export function apply(ctx) {
  const controller = new ExtensionsController((endpoint, args, signal) => ctx.connection.rpc.call('/extensions', endpoint, args, signal))
  let catalogTimer
  const refreshSlashCatalog = () => {
    window.clearTimeout(catalogTimer)
    catalogTimer = window.setTimeout(() => ctx.emit('connection/reset'), 350)
  }
  ctx.effect(() => ctx.locale.register(namespace, { zh, en }))
  ctx.effect(() => () => { window.clearTimeout(catalogTimer); controller.dispose() })
  ctx.effect(() => {
    const style = document.createElement('style')
    style.textContent = css
    document.head.append(style)
    return () => style.remove()
  })
  ctx.on('connection/reset', () => { void controller.request('list') })
  const t = ctx.locale.bind(namespace)
  const request = async (endpoint, args, options) => {
    const ok = await controller.request(endpoint, args, options)
    if (ok && refreshesSlashCatalog(endpoint, options)) refreshSlashCatalog()
    return ok
  }
  const face = { hooks: { manager: controller }, request }
  const PANEL_ID = 'skill-mcp'
  ctx.slots.inject('main', () => ctx.slots.register({
    name: 'main', key: PANEL_ID, locale: namespace,
    inject: () => face,
  }, SkillMcpPage))
  ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
    name: 'sidebar.panellist', id: PANEL_ID, order: 21, locale: namespace,
    label: () => t('panel'),
  }, SkillMcpIcon))
}

/* ── Minimal SVG Icon Set (1.5px stroke, currentColor) ─────────────────────── */

const IconProps = { viewBox: '0 0 16 16', width: 14, height: 14, fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true' }

const Icons = {
  search: () => <svg {...IconProps}><circle cx="7" cy="7" r="4.5" /><path d="m10.5 10.5 3 3" /></svg>,
  plus: () => <svg {...IconProps}><path d="M8 3.25v9.5M3.25 8h9.5" /></svg>,
  refresh: ({ spinning = false } = {}) => <svg {...IconProps} className={spinning ? 'dsh-ext-spin' : undefined}><path d="M13 8a5 5 0 1 1-1.35-3.42" /><path d="M13 2.75V5.5h-2.75" /></svg>,
  chevron: () => <svg {...IconProps} width={13} height={13} className="dsh-ext-chevron"><path d="m6 4 4 4-4 4" /></svg>,
  folder: () => <svg {...IconProps}><path d="M2 4.5A1.25 1.25 0 0 1 3.25 3.25H6l1.4 1.5h5.35A1.25 1.25 0 0 1 14 6v5.5a1.25 1.25 0 0 1-1.25 1.25H3.25A1.25 1.25 0 0 1 2 11.5v-7Z" /></svg>,
  server: () => <svg {...IconProps}><rect x="2.25" y="2.75" width="11.5" height="4.25" rx="1.25" /><rect x="2.25" y="9" width="11.5" height="4.25" rx="1.25" /><path d="M5 4.9h.01M5 11.15h.01" strokeWidth="2" /></svg>,
  edit: () => <svg {...IconProps}><path d="M11.3 2.7a1.3 1.3 0 0 1 1.85 1.85L5.8 11.9l-2.6.65.65-2.6 7.45-7.25Z" /></svg>,
  trash: () => <svg {...IconProps}><path d="M3 4.5h10M6 4.5V3.25a.75.75 0 0 1 .75-.75h2.5a.75.75 0 0 1 .75.75V4.5m1.75 0-.55 8a1.25 1.25 0 0 1-1.25 1.15H6.05A1.25 1.25 0 0 1 4.8 12.5l-.55-8" /></svg>,
  copy: () => <svg {...IconProps}><rect x="5.5" y="5.5" width="7.75" height="7.75" rx="1.25" /><path d="M10.5 5.5V4A1.25 1.25 0 0 0 9.25 2.75H4A1.25 1.25 0 0 0 2.75 4v5.25A1.25 1.25 0 0 0 4 10.5h1.5" /></svg>,
  check: () => <svg {...IconProps}><path d="m3.5 8.5 3 3 6-6.5" /></svg>,
  x: () => <svg {...IconProps}><path d="m4.25 4.25 7.5 7.5M11.75 4.25l-7.5 7.5" /></svg>,
  alert: () => <svg {...IconProps} width={16} height={16}><path d="M8 2.25 14 13H2L8 2.25Z" /><path d="M8 6.5v3M8 11.2h.01" /></svg>,
  sparkles: () => <svg {...IconProps}><path d="M8 2.25 9.25 6l3.75 1.25L9.25 8.5 8 12.25 6.75 8.5 3 7.25 6.75 6 8 2.25Z" /><path d="M12.5 10.5l.5 1.5 1.5.5-1.5.5-.5 1.5-.5-1.5-1.5-.5 1.5-.5.5-1.5Z" strokeWidth="1.2" /></svg>,
  wrench: () => <svg {...IconProps} width={13} height={13}><path d="M9.6 2.9a3.2 3.2 0 0 0-3.1 4L2.8 10.6a1.4 1.4 0 1 0 2 2l3.7-3.7a3.2 3.2 0 0 0 4-3.1L10.7 7.6 8.4 5.3l1.2-2.4Z" /></svg>,
}

export function SkillMcpIcon({ size = 16 }) {
  return <svg viewBox="0 0 16 16" width={size} height={size} fill="none" aria-hidden="true" className="dsh-ext-nav-icon">
    <path d="M5.5 2v3M10.5 2v3M3.5 5h9v3.8c0 2.2-1.8 4-4 4h-1c-2.2 0-4-1.8-4-4V5z" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M8 12.8v1.7" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
  </svg>
}

/* ── Shared Primitives ─────────────────────────────────────────────────────── */

function ToggleSwitch({ checked, disabled, label, onChange }) {
  return <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    disabled={disabled}
    className={`dsh-ext-switch${checked ? ' is-on' : ''}`}
    onClick={onChange}
  >
    <span className="dsh-ext-switch-thumb" aria-hidden="true" />
  </button>
}

function CopyButton({ value, t, className = '' }) {
  const [copied, setCopied] = useState(false)
  const timerRef = useRef()
  useEffect(() => () => window.clearTimeout(timerRef.current), [])
  const handleCopy = async event => {
    event.stopPropagation()
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      window.clearTimeout(timerRef.current)
      timerRef.current = window.setTimeout(() => setCopied(false), 1600)
    } catch {}
  }
  return <button
    type="button"
    className={`dsh-ext-icon-btn${copied ? ' is-copied' : ''} ${className}`.trim()}
    title={t(copied ? 'copied' : 'copy')}
    aria-label={t(copied ? 'copied' : 'copy')}
    onClick={handleCopy}
  >
    {copied ? <Icons.check /> : <Icons.copy />}
  </button>
}

function ToastBar({ state, t }) {
  const [showSaved, setShowSaved] = useState(false)
  useEffect(() => {
    if (!state.saved) { setShowSaved(false); return }
    setShowSaved(true)
    const timer = window.setTimeout(() => setShowSaved(false), 2400)
    return () => window.clearTimeout(timer)
  }, [state.saved, state.revision])
  if (state.error) {
    return <div className="dsh-ext-toast is-error" role="alert">
      <Icons.alert /><span>{t(state.error)}</span>
    </div>
  }
  if (showSaved) {
    return <div className="dsh-ext-toast is-success" role="status">
      <Icons.check /><span>{t('saved')}</span>
    </div>
  }
  return null
}

function useLiveRefresh(request) {
  useEffect(() => {
    void request('list')
    let timer
    const poll = () => {
      if (document.visibilityState === 'visible') void request('list', {}, { silent: true })
      timer = window.setTimeout(poll, settingsPollIntervalMs)
    }
    const refreshWhenVisible = () => {
      if (document.visibilityState === 'visible') void request('list', {}, { silent: true })
    }
    timer = window.setTimeout(poll, settingsPollIntervalMs)
    document.addEventListener('visibilitychange', refreshWhenVisible)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', refreshWhenVisible)
    }
  }, [request])
}

function skillState(skill) {
  return !skill.valid ? 'invalid' : !skill.sourceEnabled || (!skill.modelInvocable && !skill.userInvocable)
    ? 'disabled' : skill.shadowed ? 'shadowed' : !skill.modelInvocable ? 'manual' : 'available'
}

function mcpState(row) {
  const tools = row.tools ?? []
  return !row.enabled ? 'disabled' : tools.length > 0 ? 'available' : 'waiting'
}

function transportLabel(transport, t) {
  if (transport === 'stdio') return t('stdio')
  if (transport === 'streamable-http') return 'HTTP'
  if (transport === 'sse') return 'SSE'
  return transport
}

/* ── Root Page Shell ───────────────────────────────────────────────────────── */

export function SkillMcpPage({ t, useManager, request }) {
  const state = useManager(value => value)
  const [activeTab, setActiveTab] = useState('skills')
  const [skillForm, setSkillForm] = useState('')
  const [mcpAdding, setMcpAdding] = useState(false)
  const tabRefs = useRef([])
  useLiveRefresh(request)

  const busy = state.loading || state.saving
  const sources = state.sources ?? []
  const skills = state.skills ?? []
  const mcpRows = (state.extensions ?? []).filter(row => row.kind === 'mcp')
  const activeMcpCount = mcpRows.filter(row => row.enabled).length

  const tabs = [
    { id: 'skills', label: t('navSkill'), count: skills.length },
    { id: 'mcp', label: t('navMcp'), count: mcpRows.length, subCount: activeMcpCount },
  ]

  const onTabKeyDown = (event, index) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    event.preventDefault()
    const next = (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length
    setActiveTab(tabs[next].id)
    tabRefs.current[next]?.focus()
  }

  return <div className="dsh-ext-page">
    <div className="dsh-ext-shell">
      <header className="dsh-ext-topbar">
        <div className="dsh-ext-brand">
          <div className="dsh-ext-title-row">
            <h1 className="dsh-ext-page-title">{t('panelTitle')}</h1>
            <ToastBar state={state} t={t} />
          </div>
          <p className="dsh-ext-page-intro">{t('panelIntro')}</p>
        </div>
        <div className="dsh-ext-topbar-right">
          <div className="dsh-ext-segmented" role="tablist" aria-label={t('panelTitle')}>
            {tabs.map((tab, index) => <button
              key={tab.id}
              ref={el => { tabRefs.current[index] = el }}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              tabIndex={activeTab === tab.id ? 0 : -1}
              className={activeTab === tab.id ? 'is-active' : undefined}
              onClick={() => setActiveTab(tab.id)}
              onKeyDown={event => onTabKeyDown(event, index)}
            >
              <span>{tab.label}</span>
              <span className="dsh-ext-tab-count">{tab.count}</span>
            </button>)}
          </div>
        </div>
      </header>

      <div className="dsh-ext-actionbar">
        <p className="dsh-ext-actionbar-hint">
          {t(activeTab === 'skills' ? 'skillIntro' : 'mcpIntro')}
        </p>
        <div className="dsh-ext-actionbar-btns">
          <button
            type="button"
            className="dsh-ext-btn dsh-ext-btn-icon"
            disabled={busy}
            title={t('refresh')}
            aria-label={t('refresh')}
            onClick={() => request('list', {}, activeTab === 'skills' ? { refreshSlashCatalog: true } : undefined)}
          >
            <Icons.refresh spinning={busy} />
          </button>
          {activeTab === 'skills' ? <>
            <button
              type="button"
              className={`dsh-ext-btn${skillForm === 'source' ? ' is-selected' : ''}`}
              disabled={busy || !state.revision}
              onClick={() => setSkillForm(prev => prev === 'source' ? '' : 'source')}
            >
              <Icons.folder /><span>{t('add')}</span>
            </button>
            <button
              type="button"
              className="dsh-ext-btn dsh-ext-btn-primary"
              disabled={busy || sources.length === 0}
              onClick={() => setSkillForm(prev => prev === 'skill' ? '' : 'skill')}
            >
              <Icons.plus /><span>{t('newSkill')}</span>
            </button>
          </> : <button
            type="button"
            className="dsh-ext-btn dsh-ext-btn-primary"
            disabled={busy || !state.revision}
            onClick={() => setMcpAdding(prev => !prev)}
          >
            <Icons.plus /><span>{t('addMcp')}</span>
          </button>}
        </div>
      </div>

      <main className="dsh-ext-main">
        {activeTab === 'skills'
          ? <SkillSection t={t} useManager={useManager} request={request} form={skillForm} setForm={setSkillForm} managedShell />
          : <McpSection t={t} useManager={useManager} request={request} adding={mcpAdding} setAdding={setMcpAdding} managedShell />}
      </main>
    </div>
  </div>
}

/* ── Skills View ───────────────────────────────────────────────────────────── */

export function SkillSection({ t, useManager, request, form: externalForm, setForm: setExternalForm, managedShell = false }) {
  const state = useManager(value => value)
  const [localForm, setLocalForm] = useState('')
  const form = setExternalForm ? externalForm : localForm
  const setForm = setExternalForm ?? setLocalForm

  const [query, setQuery] = useState('')
  const [sourceFilter, setSourceFilter] = useState('all')
  const [groupFilter, setGroupFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')

  const busy = state.loading || state.saving
  const sources = state.sources ?? []
  const skills = state.skills ?? []
  const groups = [...new Set(skills.map(skill => skill.group).filter(Boolean))].sort((a, b) => a.localeCompare(b))
  const lowerQuery = query.trim().toLowerCase()

  const visible = skills.filter(skill => {
    const source = sources.find(item => item.id === skill.sourceId)
    const matchesQuery = !lowerQuery || `${skill.name} ${skill.description} ${source?.location ?? ''} ${skill.group ?? ''}`.toLowerCase().includes(lowerQuery)
    return matchesQuery
      && (sourceFilter === 'all' || skill.sourceId === sourceFilter)
      && (groupFilter === 'all' || (groupFilter === 'ungrouped' ? !skill.group : skill.group === groupFilter))
      && (statusFilter === 'all' || skillState(skill) === statusFilter)
  })

  const counts = {
    all: skills.length,
    available: skills.filter(skill => skill.valid && skill.modelInvocable && skill.sourceEnabled && !skill.shadowed).length,
    manual: skills.filter(skill => skill.valid && !skill.modelInvocable && skill.userInvocable && skill.sourceEnabled).length,
    invalid: skills.filter(skill => !skill.valid).length,
  }

  const statItems = [
    { id: 'all', label: t('stat_all'), value: counts.all, tone: 'neutral' },
    { id: 'available', label: t('stat_automatic'), value: counts.available, tone: 'success' },
    { id: 'manual', label: t('stat_manual'), value: counts.manual, tone: 'warn' },
    { id: 'invalid', label: t('stat_invalid'), value: counts.invalid, tone: counts.invalid > 0 ? 'error' : 'neutral' },
  ]

  const hasFilters = Boolean(lowerQuery) || sourceFilter !== 'all' || groupFilter !== 'all' || statusFilter !== 'all'
  const resetFilters = () => { setQuery(''); setSourceFilter('all'); setGroupFilter('all'); setStatusFilter('all') }

  useEffect(() => {
    if (!managedShell) {
      void request('list')
      let timer
      const poll = () => {
        if (document.visibilityState === 'visible') void request('list', {}, { silent: true })
        timer = window.setTimeout(poll, settingsPollIntervalMs)
      }
      timer = window.setTimeout(poll, settingsPollIntervalMs)
      return () => window.clearTimeout(timer)
    }
  }, [managedShell, request])

  return <section className="dsh-ext dsh-skill-manager">
    {!managedShell && <>
      <header className="dsh-ext-standalone-head">
        <div><h2>{t('navSkill')}</h2><p>{t('skillIntro')}</p></div>
        <div className="dsh-ext-actionbar-btns">
          <button type="button" className="dsh-ext-btn dsh-ext-btn-icon" disabled={busy} title={t('refresh')} aria-label={t('refresh')} onClick={() => request('list', {}, { refreshSlashCatalog: true })}><Icons.refresh spinning={busy} /></button>
          <button type="button" className="dsh-ext-btn" disabled={busy || !state.revision} onClick={() => setForm('source')}><Icons.folder /><span>{t('add')}</span></button>
          <button type="button" className="dsh-ext-btn dsh-ext-btn-primary" disabled={busy || sources.length === 0} onClick={() => setForm('skill')}><Icons.plus /><span>{t('newSkill')}</span></button>
        </div>
      </header>
      <ToastBar state={state} t={t} />
    </>}

    {form === 'source' && <SkillSourceAddForm t={t} busy={busy} onCancel={() => setForm('')} onSave={async args => {
      if (await request('add-skill', args)) setForm('')
    }} />}

    {form === 'skill' && <NewSkillForm sources={sources} t={t} busy={busy} onCancel={() => setForm('')} onSave={async args => {
      if (await request('create-skill', args)) setForm('')
    }} />}

    {sources.length > 0 && <>
      <div className="dsh-ext-stats" role="group" aria-label={t('filterStatus')}>
        {statItems.map(item => {
          const active = statusFilter === item.id
          return <button
            key={item.id}
            type="button"
            aria-pressed={active}
            className={`dsh-ext-stat tone-${item.tone}${active ? ' is-active' : ''}`}
            onClick={() => setStatusFilter(prev => prev === item.id && item.id !== 'all' ? 'all' : item.id)}
          >
            <span className="dsh-ext-stat-top">
              <span className={`dsh-ext-dot dot-${item.tone}`} aria-hidden="true" />
              <span className="dsh-ext-stat-label">{item.label}</span>
            </span>
            <strong className="dsh-ext-stat-value">{item.value}</strong>
          </button>
        })}
      </div>

      <SkillSources sources={sources} skills={skills} t={t} busy={busy} request={request} />

      <div className="dsh-ext-filterbar">
        <div className="dsh-ext-search">
          <Icons.search />
          <input
            type="search"
            value={query}
            aria-label={t('search')}
            onChange={event => setQuery(event.target.value)}
            placeholder={t('searchPlaceholder')}
          />
          {query && <button type="button" className="dsh-ext-search-clear" aria-label={t('clearSearch')} onClick={() => setQuery('')}><Icons.x /></button>}
        </div>
        <div className="dsh-ext-selects">
          <select aria-label={t('filterSource')} value={sourceFilter} onChange={event => setSourceFilter(event.target.value)}>
            <option value="all">{t('filterAllSources')}</option>
            {sources.map(source => <option key={source.id} value={source.id}>{source.id}</option>)}
          </select>
          <select aria-label={t('filterGroup')} value={groupFilter} onChange={event => setGroupFilter(event.target.value)}>
            <option value="all">{t('filterAllGroups')}</option>
            <option value="ungrouped">{t('ungrouped')}</option>
            {groups.map(group => <option key={group} value={group}>{group}</option>)}
          </select>
          <select aria-label={t('filterStatus')} value={statusFilter} onChange={event => setStatusFilter(event.target.value)}>
            <option value="all">{t('filterAllStatuses')}</option>
            <option value="available">{t('stat_automatic')}</option>
            <option value="manual">{t('stat_manual')}</option>
            <option value="disabled">{t('disabled')}</option>
            <option value="invalid">{t('stat_invalid')}</option>
            <option value="shadowed">{t('skillStatusShadowed')}</option>
          </select>
          {hasFilters && <button type="button" className="dsh-ext-link-btn" onClick={resetFilters}>{t('resetFilters')}</button>}
        </div>
      </div>

      <section className="dsh-ext-surface">
        <header className="dsh-ext-surface-head">
          <h3>{t('skillLibrary')}</h3>
          <span className="dsh-ext-count">{t('showingCount').replace('{visible}', visible.length).replace('{all}', skills.length)}</span>
        </header>
        {visible.length === 0
          ? <div className="dsh-ext-empty">
              <div className="dsh-ext-empty-icon"><Icons.sparkles /></div>
              <strong>{t(hasFilters ? 'noFilterResults' : 'noSkillsFound')}</strong>
              <p>{t(hasFilters ? 'noFilterResultsHint' : 'noSkillsFoundHint')}</p>
              {hasFilters && <button type="button" className="dsh-ext-btn" onClick={resetFilters}>{t('resetFilters')}</button>}
            </div>
          : <ul className="dsh-ext-list">
              {visible.map(skill => <SkillRow
                key={`${skill.sourceId}:${skill.relativePath}`}
                skill={skill}
                source={sources.find(item => item.id === skill.sourceId)}
                groups={groups}
                t={t}
                busy={busy}
                request={request}
              />)}
            </ul>}
      </section>
    </>}

    {sources.length === 0 && !form && <section className="dsh-ext-surface dsh-ext-empty dsh-ext-empty-lg">
      <div className="dsh-ext-empty-icon"><Icons.folder /></div>
      <strong>{t('emptySkills')}</strong>
      <p>{t('emptySkillsHint')}</p>
      <button type="button" className="dsh-ext-btn dsh-ext-btn-primary" disabled={busy || !state.revision} onClick={() => setForm('source')}>
        <Icons.plus /><span>{t('add')}</span>
      </button>
    </section>}

    <p className="dsh-ext-footnote">{t('skillFootnote')}</p>
  </section>
}

function SkillSources({ sources, skills, t, busy, request }) {
  const [editing, setEditing] = useState('')
  const [confirming, setConfirming] = useState('')
  const hasAttention = sources.some(source => !source.enabled || Boolean(source.issue))
  const [open, setOpen] = useState(() => hasAttention || skills.length === 0)
  const target = sources.find(source => source.id === confirming)
  const enabledCount = sources.filter(source => source.enabled).length

  useEffect(() => {
    if (sources.some(source => Boolean(source.issue))) setOpen(true)
  }, [sources])

  return <>
    <section className={`dsh-ext-surface dsh-ext-sources${open ? ' is-open' : ''}`}>
      <button type="button" className="dsh-ext-sources-toggle" aria-expanded={open} onClick={() => setOpen(prev => !prev)}>
        <Icons.chevron />
        <span className="dsh-ext-sources-title">{t('skillSources')}</span>
        <span className="dsh-ext-count">{t('enabledCount').replace('{enabled}', enabledCount).replace('{total}', sources.length)}</span>
        {hasAttention && !open && <span className="dsh-ext-dot dot-warn" aria-hidden="true" />}
      </button>
      {open && <ul className="dsh-ext-list">
        {sources.map(source => {
          const count = skills.filter(skill => skill.sourceId === source.id).length
          const tone = source.issue ? 'error' : source.enabled ? 'success' : 'neutral'
          return <li key={source.id} className="dsh-ext-row">
            <div className="dsh-ext-row-main">
              <div className="dsh-ext-row-title">
                <span className={`dsh-ext-dot dot-${tone}`} aria-hidden="true" />
                <strong>{source.id}</strong>
                <span className="dsh-ext-count">{count}</span>
                {source.issue && <span className="dsh-ext-pill pill-error">{t(`issue_${source.issue}`)}</span>}
              </div>
              <div className="dsh-ext-code-line">
                <code title={source.location}>{source.location}</code>
                <CopyButton value={source.location} t={t} />
              </div>
            </div>
            <div className="dsh-ext-row-actions">
              <button type="button" className="dsh-ext-icon-btn" disabled={busy} title={t('edit')} aria-label={`${t('edit')} ${source.id}`} onClick={() => setEditing(editing === source.id ? '' : source.id)}>
                <Icons.edit />
              </button>
              <button type="button" className="dsh-ext-icon-btn is-danger" disabled={busy} title={t('delete')} aria-label={`${t('delete')} ${source.id}`} onClick={() => setConfirming(source.id)}>
                <Icons.trash />
              </button>
              <ToggleSwitch
                checked={source.enabled}
                disabled={busy}
                label={`${t(source.enabled ? 'disable' : 'enable')} ${source.id}`}
                onChange={() => request('enable', { id: source.id, enabled: !source.enabled }, { refreshSlashCatalog: true })}
              />
            </div>
            {editing === source.id && <SkillSourceEditForm source={source} t={t} busy={busy} onCancel={() => setEditing('')} onSave={async args => {
              if (await request('update-skill-source', args)) setEditing('')
            }} />}
          </li>
        })}
      </ul>}
    </section>
    {target && <ConfirmDialog
      title={t('deleteExtensionTitle')}
      message={t('deleteExtensionConfirm').replace('{name}', target.id)}
      t={t}
      busy={busy}
      onCancel={() => setConfirming('')}
      onConfirm={async () => {
        if (await request('delete-extension', { id: target.id }, { refreshSlashCatalog: true })) {
          setEditing('')
          setConfirming('')
        }
      }}
    />}
  </>
}

function SkillRow({ skill, source, groups, t, busy, request }) {
  const [expanded, setExpanded] = useState(false)
  const [editing, setEditing] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const state = skillState(skill)
  const tone = state === 'available' ? 'success' : state === 'manual' ? 'warn' : state === 'invalid' ? 'error' : state === 'shadowed' ? 'accent' : 'neutral'
  const invocation = skill.modelInvocable && skill.userInvocable ? 'both'
    : skill.modelInvocable ? 'modelOnly' : skill.userInvocable ? 'manualOnly' : 'none'
  const statusLabel = !skill.valid ? 'skillStatusInvalid' : !skill.sourceEnabled ? 'skillStatusSourceDisabled'
    : skill.shadowed ? 'skillStatusShadowed' : ''
  const update = patch => request('set-skill-invocation', {
    sourceId: skill.sourceId, relativePath: skill.relativePath, skillRevision: skill.revision,
    modelInvocable: skill.modelInvocable, userInvocable: skill.userInvocable, ...patch,
  })

  return <li className={`dsh-ext-row dsh-ext-skill-row${expanded ? ' is-open' : ''}`}>
    <div className="dsh-ext-skill-summary" onClick={() => setExpanded(prev => !prev)}>
      <div className="dsh-ext-row-main">
        <div className="dsh-ext-row-title">
          <span className={`dsh-ext-dot dot-${tone}`} aria-hidden="true" />
          <strong>{skill.name}</strong>
          {skill.group && <span className="dsh-ext-pill pill-group">{skill.group}</span>}
          {invocation !== 'both' && <span className="dsh-ext-pill">{t(`invocation_${invocation}`)}</span>}
          {statusLabel && <span className={`dsh-ext-pill pill-${tone}`}>{t(statusLabel)}</span>}
        </div>
        <p className="dsh-ext-row-desc">{skill.description || t('noDescription')}</p>
      </div>
      <div className="dsh-ext-row-meta" onClick={event => event.stopPropagation()}>
        <span className="dsh-ext-meta-path" title={`${source?.id ?? skill.sourceId} · ${skill.relativePath}`}>{skill.sourceId}</span>
        <button
          type="button"
          className="dsh-ext-disclosure-btn"
          aria-expanded={expanded}
          onClick={() => setExpanded(prev => !prev)}
        >
          <span>{t(expanded ? 'collapse' : 'details')}</span>
          <Icons.chevron />
        </button>
      </div>
    </div>

    {expanded && <div className="dsh-ext-drawer">
      <div className="dsh-ext-drawer-path">
        <code>{source?.id} / {skill.relativePath}</code>
        <span className="dsh-ext-pill">{t(`format_${skill.format}`)}</span>
        <CopyButton value={skill.relativePath} t={t} />
      </div>

      {skill.whenToUse && <div className="dsh-ext-drawer-block">
        <h4>{t('whenToUse')}</h4>
        <p>{skill.whenToUse}</p>
      </div>}

      {skill.issues.length > 0 && <div className="dsh-ext-drawer-alert">
        <h4><Icons.alert /><span>{t('diagnostics')}</span></h4>
        <ul>{skill.issues.map(issue => <li key={issue}>{t(`issue_${issue}`)}</li>)}</ul>
      </div>}

      <div className="dsh-ext-drawer-grid">
        <div className="dsh-ext-drawer-block">
          <h4>{t('invocation')}</h4>
          <label className="dsh-ext-check">
            <input type="checkbox" checked={skill.modelInvocable} disabled={busy || !skill.valid} onChange={event => update({ modelInvocable: event.target.checked })} />
            <span>{t('modelInvocable')}</span>
          </label>
          <label className="dsh-ext-check">
            <input type="checkbox" checked={skill.userInvocable} disabled={busy || !skill.valid} onChange={event => update({ userInvocable: event.target.checked })} />
            <span>{t('userInvocable')}</span>
          </label>
        </div>

        <SkillGroupEditor skill={skill} groups={groups} t={t} busy={busy} request={request} />
      </div>

      <div className="dsh-ext-drawer-block">
        <h4>{t('resources')}</h4>
        {skill.resources.length
          ? <div className="dsh-ext-chips">{skill.resources.map(path => <code key={path}>{path}</code>)}</div>
          : <p className="dsh-ext-muted">{t('noResources')}</p>}
      </div>

      <div className="dsh-ext-drawer-footer">
        <button type="button" className="dsh-ext-btn" disabled={busy || !skill.valid} onClick={() => setEditing(prev => !prev)}>
          <Icons.edit /><span>{t('edit')}</span>
        </button>
        <button type="button" className="dsh-ext-btn dsh-ext-btn-danger" disabled={busy || !skill.valid} onClick={() => setConfirming(true)}>
          <Icons.trash /><span>{t('delete')}</span>
        </button>
      </div>

      {editing && <SkillEditForm skill={skill} t={t} busy={busy} onCancel={() => setEditing(false)} onSave={async args => {
        if (await request('update-skill', args)) setEditing(false)
      }} />}
    </div>}

    {confirming && <ConfirmDialog
      title={t('deleteSkillTitle')}
      message={t('deleteSkillConfirm').replace('{name}', skill.name)}
      t={t}
      busy={busy}
      onCancel={() => setConfirming(false)}
      onConfirm={async () => {
        const ok = await request('delete-skill', {
          sourceId: skill.sourceId, relativePath: skill.relativePath, skillRevision: skill.revision,
        })
        if (!ok) setConfirming(false)
      }}
    />}
  </li>
}

/* ── MCP View ──────────────────────────────────────────────────────────────── */

export function McpSection({ t, useManager, request, adding: externalAdding, setAdding: setExternalAdding, managedShell = false }) {
  const state = useManager(value => value)
  const [localAdding, setLocalAdding] = useState(false)
  const adding = setExternalAdding ? externalAdding : localAdding
  const setAdding = setExternalAdding ?? setLocalAdding

  const [editingId, setEditingId] = useState('')
  const [confirming, setConfirming] = useState('')
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const busy = state.loading || state.saving
  const rows = (state.extensions ?? []).filter(row => row.kind === 'mcp')
  const lowerQuery = query.trim().toLowerCase()

  const counts = {
    all: rows.length,
    available: rows.filter(row => mcpState(row) === 'available').length,
    waiting: rows.filter(row => mcpState(row) === 'waiting').length,
    disabled: rows.filter(row => mcpState(row) === 'disabled').length,
  }

  const statItems = [
    { id: 'all', label: t('stat_all'), value: counts.all, tone: 'neutral' },
    { id: 'available', label: t('status_available'), value: counts.available, tone: 'success' },
    { id: 'waiting', label: t('status_waiting'), value: counts.waiting, tone: counts.waiting > 0 ? 'warn' : 'neutral' },
    { id: 'disabled', label: t('status_disabled'), value: counts.disabled, tone: 'neutral' },
  ]

  const visible = rows.filter(row => {
    const matchesQuery = !lowerQuery || `${row.id} ${row.location} ${row.transport}`.toLowerCase().includes(lowerQuery)
    return matchesQuery && (statusFilter === 'all' || mcpState(row) === statusFilter)
  })
  const hasFilters = Boolean(lowerQuery) || statusFilter !== 'all'

  useEffect(() => {
    if (!managedShell) {
      void request('list')
      let timer
      const poll = () => {
        if (document.visibilityState === 'visible') void request('list', {}, { silent: true })
        timer = window.setTimeout(poll, settingsPollIntervalMs)
      }
      timer = window.setTimeout(poll, settingsPollIntervalMs)
      return () => window.clearTimeout(timer)
    }
  }, [managedShell, request])

  return <section className="dsh-ext dsh-mcp-manager">
    {!managedShell && <>
      <header className="dsh-ext-standalone-head">
        <div><h2>{t('navMcp')}</h2><p>{t('mcpIntro')}</p></div>
        <div className="dsh-ext-actionbar-btns">
          <button type="button" className="dsh-ext-btn dsh-ext-btn-icon" disabled={busy} title={t('refresh')} aria-label={t('refresh')} onClick={() => request('list')}><Icons.refresh spinning={busy} /></button>
          <button type="button" className="dsh-ext-btn dsh-ext-btn-primary" disabled={busy || !state.revision} onClick={() => setAdding(prev => !prev)}><Icons.plus /><span>{t('addMcp')}</span></button>
        </div>
      </header>
      <ToastBar state={state} t={t} />
    </>}

    {adding && <McpForm t={t} busy={busy} onCancel={() => setAdding(false)} onSave={async args => {
      if (await request('add-mcp', args)) setAdding(false)
    }} />}

    {rows.length > 0 && <>
      <div className="dsh-ext-stats" role="group" aria-label={t('filterStatus')}>
        {statItems.map(item => {
          const active = statusFilter === item.id
          return <button
            key={item.id}
            type="button"
            aria-pressed={active}
            className={`dsh-ext-stat tone-${item.tone}${active ? ' is-active' : ''}`}
            onClick={() => setStatusFilter(prev => prev === item.id && item.id !== 'all' ? 'all' : item.id)}
          >
            <span className="dsh-ext-stat-top">
              <span className={`dsh-ext-dot dot-${item.tone}`} aria-hidden="true" />
              <span className="dsh-ext-stat-label">{item.label}</span>
            </span>
            <strong className="dsh-ext-stat-value">{item.value}</strong>
          </button>
        })}
      </div>

      {rows.length > 2 && <div className="dsh-ext-filterbar dsh-ext-filterbar-single">
        <div className="dsh-ext-search">
          <Icons.search />
          <input
            type="search"
            value={query}
            aria-label={t('search')}
            onChange={event => setQuery(event.target.value)}
            placeholder={t('mcpSearchPlaceholder')}
          />
          {query && <button type="button" className="dsh-ext-search-clear" aria-label={t('clearSearch')} onClick={() => setQuery('')}><Icons.x /></button>}
        </div>
      </div>}

      <section className="dsh-ext-surface">
        <header className="dsh-ext-surface-head">
          <h3>{t('mcp')}</h3>
          <span className="dsh-ext-count">{t('showingCount').replace('{visible}', visible.length).replace('{all}', rows.length)}</span>
        </header>
        {visible.length === 0
          ? <div className="dsh-ext-empty">
              <div className="dsh-ext-empty-icon"><Icons.server /></div>
              <strong>{t('emptyMcpFilter')}</strong>
              <p>{t('emptyMcpFilterHint')}</p>
              {hasFilters && <button type="button" className="dsh-ext-btn" onClick={() => { setQuery(''); setStatusFilter('all') }}>{t('resetFilters')}</button>}
            </div>
          : <ul className="dsh-ext-list">
              {visible.map(row => <McpRow
                key={row.id}
                row={row}
                t={t}
                busy={busy}
                editing={editingId === row.id}
                onToggleEdit={() => setEditingId(prev => prev === row.id ? '' : row.id)}
                onCloseEdit={() => setEditingId('')}
                onDelete={() => setConfirming(row.id)}
                request={request}
              />)}
            </ul>}
      </section>
    </>}

    {rows.length === 0 && !adding && <section className="dsh-ext-surface dsh-ext-empty dsh-ext-empty-lg">
      <div className="dsh-ext-empty-icon"><Icons.server /></div>
      <strong>{t('emptyMcp')}</strong>
      <p>{t('emptyMcpHint')}</p>
      <button type="button" className="dsh-ext-btn dsh-ext-btn-primary" disabled={busy || !state.revision} onClick={() => setAdding(true)}>
        <Icons.plus /><span>{t('addMcp')}</span>
      </button>
    </section>}

    <p className="dsh-ext-footnote">{t('mcpFootnote')}</p>

    {confirming && <ConfirmDialog
      title={t('deleteMcpTitle')}
      message={t('deleteMcpConfirm').replace('{name}', confirming)}
      t={t}
      busy={busy}
      onCancel={() => setConfirming('')}
      onConfirm={async () => {
        if (await request('delete-extension', { id: confirming })) {
          setEditingId('')
          setConfirming('')
        }
      }}
    />}
  </section>
}

function McpRow({ row, t, busy, editing, onToggleEdit, onCloseEdit, onDelete, request }) {
  const [toolsOpen, setToolsOpen] = useState(false)
  const tools = row.tools ?? []
  const state = mcpState(row)
  const tone = state === 'available' ? 'success' : state === 'waiting' ? 'warn' : 'neutral'
  const prefix = `mcp__${row.id}__`
  const fullTarget = row.configuration?.transport === 'stdio'
    ? [row.configuration.command, ...(row.configuration.args ?? [])].join(' ')
    : row.configuration?.url ?? row.location

  return <li className={`dsh-ext-row dsh-ext-mcp-row${toolsOpen || editing ? ' is-open' : ''}`}>
    <div className="dsh-ext-mcp-top">
      <div className="dsh-ext-row-main">
        <div className="dsh-ext-row-title">
          <span className={`dsh-ext-dot dot-${tone}${state === 'waiting' ? ' is-pulse' : ''}`} aria-hidden="true" />
          <strong>{row.id}</strong>
          <span className="dsh-ext-pill pill-mono">{transportLabel(row.transport, t)}</span>
          <span className={`dsh-ext-status-text tone-${tone}`}>{t(`status_${state}`)}</span>
        </div>
        <div className="dsh-ext-code-line">
          <code title={fullTarget}>{fullTarget}</code>
          <CopyButton value={fullTarget} t={t} />
        </div>
      </div>

      <div className="dsh-ext-row-actions">
        {tools.length > 0 && <button
          type="button"
          className={`dsh-ext-tool-trigger${toolsOpen ? ' is-open' : ''}`}
          aria-expanded={toolsOpen}
          onClick={() => setToolsOpen(prev => !prev)}
        >
          <Icons.wrench />
          <span>{t('toolsCount').replace('{count}', tools.length)}</span>
          <Icons.chevron />
        </button>}
        <button type="button" className={`dsh-ext-icon-btn${editing ? ' is-active' : ''}`} disabled={busy} title={t('edit')} aria-label={`${t('edit')} ${row.id}`} onClick={onToggleEdit}>
          <Icons.edit />
        </button>
        <button type="button" className="dsh-ext-icon-btn is-danger" disabled={busy} title={t('delete')} aria-label={`${t('delete')} ${row.id}`} onClick={onDelete}>
          <Icons.trash />
        </button>
        <ToggleSwitch
          checked={row.enabled}
          disabled={busy}
          label={`${t(row.enabled ? 'disable' : 'enable')} ${row.id}`}
          onChange={() => request('enable', { id: row.id, enabled: !row.enabled })}
        />
      </div>
    </div>

    {toolsOpen && tools.length > 0 && <div className="dsh-ext-mcp-tools">
      <div className="dsh-ext-chips">
        {tools.map(name => <code key={name} title={name}>{name.startsWith(prefix) ? name.slice(prefix.length) : name}</code>)}
      </div>
    </div>}

    {editing && <McpForm row={row} t={t} busy={busy} onCancel={onCloseEdit} onSave={async args => {
      if (await request('update-mcp', args)) onCloseEdit()
    }} />}
  </li>
}

/* ── Forms & Dialogs ───────────────────────────────────────────────────────── */

function SkillSourceAddForm({ t, busy, onSave, onCancel }) {
  const prefix = useId()
  return <form className="dsh-ext-panel-form" onSubmit={event => {
    event.preventDefault()
    void onSave({ directory: new FormData(event.currentTarget).get('directory') })
  }}>
    <header className="dsh-ext-form-head">
      <h3>{t('addSourceTitle')}</h3>
      <button type="button" className="dsh-ext-icon-btn" aria-label={t('close')} onClick={onCancel}><Icons.x /></button>
    </header>
    <fieldset disabled={busy}>
      <label className="dsh-ext-span" htmlFor={`${prefix}-directory`}>
        <span>{t('directory')}</span>
        <input id={`${prefix}-directory`} name="directory" required autoFocus autoComplete="off" placeholder={t('directoryPlaceholder')} className="is-mono" />
      </label>
      <div className="dsh-ext-form-actions">
        <button type="button" className="dsh-ext-btn" onClick={onCancel}>{t('cancel')}</button>
        <button type="submit" className="dsh-ext-btn dsh-ext-btn-primary">{t(busy ? 'saving' : 'save')}</button>
      </div>
    </fieldset>
  </form>
}

function SkillSourceEditForm({ source, t, busy, onSave, onCancel }) {
  const prefix = useId()
  return <form className="dsh-ext-inline-form" onSubmit={event => {
    event.preventDefault()
    void onSave({ id: source.id, directory: new FormData(event.currentTarget).get('directory') })
  }}>
    <fieldset disabled={busy}>
      <label className="dsh-ext-span" htmlFor={`${prefix}-directory`}>
        <span>{t('directory')}</span>
        <input id={`${prefix}-directory`} name="directory" required autoComplete="off" defaultValue={source.location} className="is-mono" />
      </label>
      <div className="dsh-ext-form-actions">
        <button type="button" className="dsh-ext-btn" onClick={onCancel}>{t('cancel')}</button>
        <button type="submit" className="dsh-ext-btn dsh-ext-btn-primary">{t(busy ? 'saving' : 'saveChanges')}</button>
      </div>
    </fieldset>
  </form>
}

function NewSkillForm({ sources, t, busy, onSave, onCancel }) {
  const prefix = useId()
  return <form className="dsh-ext-panel-form" onSubmit={event => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    void onSave({
      sourceId: data.get('sourceId'), name: data.get('name'), description: data.get('description'),
      whenToUse: data.get('whenToUse'), modelInvocable: data.has('modelInvocable'),
      userInvocable: data.has('userInvocable'), structure: data.get('structure'),
    })
  }}>
    <header className="dsh-ext-form-head">
      <h3>{t('newSkillTitle')}</h3>
      <button type="button" className="dsh-ext-icon-btn" aria-label={t('close')} onClick={onCancel}><Icons.x /></button>
    </header>
    <fieldset disabled={busy}>
      <label htmlFor={`${prefix}-sourceId`}>
        <span>{t('source')}</span>
        <select id={`${prefix}-sourceId`} name="sourceId">
          {sources.map(source => <option key={source.id} value={source.id}>{source.id}</option>)}
        </select>
      </label>
      <label htmlFor={`${prefix}-name`}>
        <span>{t('skillName')}</span>
        <input id={`${prefix}-name`} name="name" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" autoComplete="off" placeholder={t('skillNamePlaceholder')} className="is-mono" />
      </label>
      <label className="dsh-ext-span" htmlFor={`${prefix}-description`}>
        <span>{t('description')}</span>
        <textarea id={`${prefix}-description`} name="description" rows={2} required />
      </label>
      <label className="dsh-ext-span" htmlFor={`${prefix}-whenToUse`}>
        <span>{t('whenToUse')}</span>
        <textarea id={`${prefix}-whenToUse`} name="whenToUse" rows={2} />
      </label>
      <label htmlFor={`${prefix}-structure`}>
        <span>{t('structure')}</span>
        <select id={`${prefix}-structure`} name="structure">
          <option value="minimal">{t('structureMinimal')}</option>
          <option value="standard">{t('structureStandard')}</option>
        </select>
      </label>
      <div className="dsh-ext-flags">
        <span className="dsh-ext-field-label">{t('invocation')}</span>
        <label className="dsh-ext-check"><input type="checkbox" name="modelInvocable" defaultChecked /><span>{t('modelInvocable')}</span></label>
        <label className="dsh-ext-check"><input type="checkbox" name="userInvocable" defaultChecked /><span>{t('userInvocable')}</span></label>
      </div>
      <div className="dsh-ext-form-actions">
        <button type="button" className="dsh-ext-btn" onClick={onCancel}>{t('cancel')}</button>
        <button type="submit" className="dsh-ext-btn dsh-ext-btn-primary">{t(busy ? 'saving' : 'create')}</button>
      </div>
    </fieldset>
  </form>
}

function SkillEditForm({ skill, t, busy, onSave, onCancel }) {
  const prefix = useId()
  return <form className="dsh-ext-edit-form" onSubmit={event => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    void onSave({
      sourceId: skill.sourceId, relativePath: skill.relativePath, skillRevision: skill.revision,
      description: data.get('description'), whenToUse: data.get('whenToUse'), content: data.get('content'),
      modelInvocable: data.has('modelInvocable'), userInvocable: data.has('userInvocable'),
    })
  }}>
    <header className="dsh-ext-form-head is-compact">
      <h4>{t('editSkillTitle')}</h4>
      <button type="button" className="dsh-ext-icon-btn" aria-label={t('close')} onClick={onCancel}><Icons.x /></button>
    </header>
    <fieldset disabled={busy}>
      <label className="dsh-ext-span" htmlFor={`${prefix}-description`}>
        <span>{t('description')}</span>
        <textarea id={`${prefix}-description`} name="description" rows={2} required defaultValue={skill.description} />
      </label>
      <label className="dsh-ext-span" htmlFor={`${prefix}-whenToUse`}>
        <span>{t('whenToUse')}</span>
        <textarea id={`${prefix}-whenToUse`} name="whenToUse" rows={2} defaultValue={skill.whenToUse} />
      </label>
      <label className="dsh-ext-span" htmlFor={`${prefix}-content`}>
        <span>{t('instructions')}</span>
        <textarea id={`${prefix}-content`} name="content" rows={10} defaultValue={skill.content} className="is-mono" />
      </label>
      <div className="dsh-ext-flags dsh-ext-span">
        <span className="dsh-ext-field-label">{t('invocation')}</span>
        <div className="dsh-ext-flags-inline">
          <label className="dsh-ext-check"><input type="checkbox" name="modelInvocable" defaultChecked={skill.modelInvocable} /><span>{t('modelInvocable')}</span></label>
          <label className="dsh-ext-check"><input type="checkbox" name="userInvocable" defaultChecked={skill.userInvocable} /><span>{t('userInvocable')}</span></label>
        </div>
      </div>
      <div className="dsh-ext-form-actions">
        <button type="button" className="dsh-ext-btn" onClick={onCancel}>{t('cancel')}</button>
        <button type="submit" className="dsh-ext-btn dsh-ext-btn-primary">{t(busy ? 'saving' : 'saveChanges')}</button>
      </div>
    </fieldset>
  </form>
}

function SkillGroupEditor({ skill, groups, t, busy, request }) {
  const currentGroup = skill.group ?? ''
  const [group, setGroup] = useState(currentGroup)
  const suggestions = useId()
  useEffect(() => setGroup(currentGroup), [currentGroup])
  return <form className="dsh-ext-group-form" onSubmit={event => {
    event.preventDefault()
    void request('set-skill-group', { sourceId: skill.sourceId, relativePath: skill.relativePath, skillRevision: skill.revision, group })
  }}>
    <label>
      <span className="dsh-ext-field-label">{t('customGroup')}</span>
      <div className="dsh-ext-group-row">
        <input list={suggestions} value={group} maxLength={64} disabled={busy || !skill.valid} onChange={event => setGroup(event.target.value)} placeholder={t('groupPlaceholder')} />
        <button type="submit" className="dsh-ext-btn" disabled={busy || !skill.valid || group.trim() === currentGroup}>{t('saveGroup')}</button>
      </div>
    </label>
    <datalist id={suggestions}>{groups.map(name => <option key={name} value={name} />)}</datalist>
  </form>
}

function McpForm({ row, t, busy, onSave, onCancel }) {
  const prefix = useId()
  const initial = row?.configuration ?? { transport: 'stdio', command: '', args: [], cwd: '', url: '', reconnectInterval: 7 }
  const [transport, setTransport] = useState(initial.transport)
  const [reconnectInterval, setReconnectInterval] = useState(initial.reconnectInterval ?? 7)
  const transportRefs = useRef([])
  const transports = [
    { id: 'stdio', label: t('stdio') },
    { id: 'streamable-http', label: t('http') },
    { id: 'sse', label: t('sse') },
  ]
  const onTransportKeyDown = (event, index) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    event.preventDefault()
    const next = (index + (event.key === 'ArrowRight' ? 1 : -1) + transports.length) % transports.length
    setTransport(transports[next].id)
    transportRefs.current[next]?.focus()
  }

  return <form className={row ? 'dsh-ext-inline-form' : 'dsh-ext-panel-form'} onSubmit={event => {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.currentTarget))
    const configuration = JSON.stringify(transport === 'stdio'
      ? { transport, command: data.command, args: (data.args ?? '').split(/\r?\n/).filter(Boolean), cwd: data.cwd ?? '', reconnectInterval }
      : { transport, url: data.url, reconnectInterval })
    void onSave({ id: row?.id ?? data.id, configuration })
  }}>
    {!row && <header className="dsh-ext-form-head">
      <h3>{t('addMcpTitle')}</h3>
      <button type="button" className="dsh-ext-icon-btn" aria-label={t('close')} onClick={onCancel}><Icons.x /></button>
    </header>}
    <fieldset disabled={busy}>
      {!row && <label className="dsh-ext-span" htmlFor={`${prefix}-id`}>
        <span>{t('id')}</span>
        <input id={`${prefix}-id`} name="id" required autoFocus autoComplete="off" pattern="[A-Za-z0-9_\-]{1,32}" maxLength={32} placeholder={t('idPlaceholder')} className="is-mono" />
      </label>}

      <div className="dsh-ext-span dsh-ext-field">
        <span className="dsh-ext-field-label">{t('transport')}</span>
        <div className="dsh-ext-transport-switch" role="radiogroup" aria-label={t('transport')}>
          {transports.map((item, index) => <button
            key={item.id}
            ref={el => { transportRefs.current[index] = el }}
            type="button"
            role="radio"
            aria-checked={transport === item.id}
            tabIndex={transport === item.id ? 0 : -1}
            className={transport === item.id ? 'is-active' : undefined}
            onClick={() => setTransport(item.id)}
            onKeyDown={event => onTransportKeyDown(event, index)}
          >{item.label}</button>)}
        </div>
      </div>

      {transport === 'stdio' ? <>
        <label htmlFor={`${prefix}-command`}>
          <span>{t('command')}</span>
          <input id={`${prefix}-command`} name="command" required autoComplete="off" defaultValue={initial.command} placeholder={t('commandPlaceholder')} className="is-mono" />
        </label>
        <label htmlFor={`${prefix}-cwd`}>
          <span>{t('cwd')}</span>
          <input id={`${prefix}-cwd`} name="cwd" autoComplete="off" defaultValue={initial.cwd} placeholder={t('cwdPlaceholder')} className="is-mono" />
        </label>
        <label className="dsh-ext-span" htmlFor={`${prefix}-args`}>
          <span>{t('args')}</span>
          <textarea id={`${prefix}-args`} name="args" rows={3} defaultValue={(initial.args ?? []).join('\n')} placeholder={t('argsPlaceholder')} className="is-mono" />
        </label>
      </> : <label className="dsh-ext-span" htmlFor={`${prefix}-url`}>
        <span>{t('url')}</span>
        <input id={`${prefix}-url`} type="url" name="url" required autoComplete="off" defaultValue={initial.url} placeholder={t('urlPlaceholder')} className="is-mono" />
      </label>}

      <div className="dsh-ext-span dsh-ext-slider-card">
        <div className="dsh-ext-slider-head">
          <label htmlFor={`${prefix}-reconnect`}>{t('reconnectInterval')}</label>
          <span className="dsh-ext-slider-val">{reconnectInterval} {t('seconds')}</span>
        </div>
        <input
          id={`${prefix}-reconnect`}
          type="range"
          min="3"
          max="60"
          step="1"
          value={reconnectInterval}
          onChange={event => setReconnectInterval(Number(event.target.value))}
        />
        <div className="dsh-ext-slider-scale">
          <span>3{t('seconds')}</span>
          <button type="button" className="dsh-ext-link-btn" onClick={() => setReconnectInterval(7)}>{t('reconnectDefault')}</button>
          <span>60{t('seconds')}</span>
        </div>
        <p className="dsh-ext-slider-hint">{t('reconnectIntervalDesc')}</p>
      </div>

      <p className="dsh-ext-span dsh-ext-security-note">
        <Icons.alert /><span>{t('secret')}</span>
      </p>

      <div className="dsh-ext-form-actions">
        <button type="button" className="dsh-ext-btn" onClick={onCancel}>{t('cancel')}</button>
        <button type="submit" className="dsh-ext-btn dsh-ext-btn-primary">{t(busy ? 'saving' : row ? 'saveChanges' : 'save')}</button>
      </div>
    </fieldset>
  </form>
}

function isOutsideDialog(event, element) {
  const rect = element.getBoundingClientRect()
  return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom
}

function ConfirmDialog({ title, message, t, busy, onConfirm, onCancel }) {
  const dialog = useRef(null)
  const cancel = useRef(null)
  const pressedOutside = useRef(false)
  const titleId = useId()
  const messageId = useId()
  useEffect(() => {
    const node = dialog.current
    if (!node) return
    if (!node.open) node.showModal()
    cancel.current?.focus()
    return () => { if (node.open) node.close() }
  }, [])
  return <dialog
    ref={dialog}
    className="dsh-confirm"
    closedby={busy ? 'none' : 'any'}
    aria-labelledby={titleId}
    aria-describedby={messageId}
    onCancel={event => { event.preventDefault(); if (!busy) onCancel() }}
    onPointerDown={event => {
      pressedOutside.current = !busy && event.currentTarget === dialog.current && isOutsideDialog(event, event.currentTarget)
    }}
    onPointerUp={event => {
      const outside = pressedOutside.current
      pressedOutside.current = false
      if (outside && !busy && isOutsideDialog(event, event.currentTarget)) onCancel()
    }}
  >
    <div className="dsh-confirm-icon" aria-hidden="true"><Icons.alert /></div>
    <div className="dsh-confirm-copy">
      <h3 id={titleId}>{title}</h3>
      <p id={messageId}>{message}</p>
    </div>
    <div className="dsh-confirm-actions">
      <button ref={cancel} type="button" autoFocus disabled={busy} onClick={onCancel}>{t('cancel')}</button>
      <button className="dsh-confirm-delete" type="button" disabled={busy} onClick={() => void onConfirm()}>{t(busy ? 'deleting' : 'confirmDelete')}</button>
    </div>
  </dialog>
}
