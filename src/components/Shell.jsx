import { useEffect, useRef, useState } from 'react'
import {
  Bell, Check, ChevronDown, ChevronRight, CircleGauge, Command, LayoutDashboard,
  Menu, PanelLeftClose, PanelLeftOpen, Play, Plug, Search, Settings, Sparkles,
  Workflow, X, Layers3, Building2, UserRound,
} from 'lucide-react'
import { navigation } from '../data'
import { BrandMark } from './Visuals'

const navIcons = {
  dashboard: LayoutDashboard, workflows: Workflow, templates: Layers3,
  executions: Play, integrations: Plug, settings: Settings,
}

export function Sidebar({ page, navigate, collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const sidebarRef = useRef(null)
  useEffect(() => {
    if (!mobileOpen) return
    const previousFocus = document.activeElement
    const previousOverflow = document.body.style.overflow
    const sidebar = sidebarRef.current
    const desktop = window.matchMedia('(min-width: 851px)')
    document.body.style.overflow = 'hidden'
    sidebar?.querySelector('[aria-current="page"]')?.focus()
    function keepFocus(event) {
      if (event.key !== 'Tab' || !sidebar) return
      const items = [...sidebar.querySelectorAll('button')].filter(item => item.getClientRects().length)
      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
    }
    function onDesktop(event) { if (event.matches) setMobileOpen(false) }
    document.addEventListener('keydown', keepFocus)
    desktop.addEventListener('change', onDesktop)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', keepFocus)
      desktop.removeEventListener('change', onDesktop)
      previousFocus?.focus()
    }
  }, [mobileOpen, setMobileOpen])
  return (
    <>
      {mobileOpen && <button className="drawer-overlay" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
      <aside ref={sidebarRef} className={`sidebar ${collapsed ? 'is-collapsed' : ''} ${mobileOpen ? 'is-mobile-open' : ''}`}>
        <div className="brand-row">
          <div className="brand"><BrandMark /><span>FLOWMATE</span></div>
          <button className="icon-button collapse-button" onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
            {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          </button>
          <button className="icon-button mobile-close" aria-label="Close navigation" onClick={() => setMobileOpen(false)}><X size={20} /></button>
        </div>
        <div className="nav-label">Workspace</div>
        <nav className="side-nav" aria-label="Main navigation">
          {navigation.map(({ id, label }) => {
            const Icon = navIcons[id]
            return (
              <button key={id} className={`nav-item ${page === id ? 'is-active' : ''}`}
                aria-label={label} aria-current={page === id ? 'page' : undefined} title={collapsed ? label : undefined}
                onClick={() => { navigate(id); setMobileOpen(false) }}>
                <Icon size={20} strokeWidth={1.8} /><span>{label}</span>
              </button>
            )
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="workspace-card">
            <span className="workspace-icon"><Building2 size={20} strokeWidth={1.8} /></span>
            <span className="workspace-copy"><strong>Personal workspace</strong><small>Demo workspace</small></span>
          </div>
        </div>
      </aside>
    </>
  )
}

export function Header({ page, navigate, workflows, openWorkflow, setMobileOpen, notificationsRead, setNotificationsRead }) {
  const [panel, setPanel] = useState('')
  const [query, setQuery] = useState('')
  const searchRef = useRef(null)
  const headerRef = useRef(null)
  const title = navigation.find(item => item.id === page)?.label

  useEffect(() => {
    function handleKey(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setPanel('search')
        searchRef.current?.focus()
      }
      if (event.key === 'Escape') setPanel('')
    }
    function handleOutside(event) {
      if (!headerRef.current?.contains(event.target)) setPanel('')
    }
    window.addEventListener('keydown', handleKey)
    document.addEventListener('pointerdown', handleOutside)
    return () => {
      window.removeEventListener('keydown', handleKey)
      document.removeEventListener('pointerdown', handleOutside)
    }
  }, [])

  const normalized = query.trim().toLowerCase()
  const pages = normalized ? navigation.filter(item => item.label.toLowerCase().includes(normalized)) : []
  const matches = normalized ? workflows.filter(item => item.name.toLowerCase().includes(normalized)).slice(0, 5) : []
  function go(id) {
    navigate(id)
    setPanel('')
    setQuery('')
  }
  return (
    <header className="top-header" ref={headerRef}>
      <div className="header-location">
        <button className="icon-button mobile-menu" aria-label="Open navigation" onClick={() => setMobileOpen(true)}><Menu size={21} /></button>
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <span>Workspace</span><ChevronRight size={15} /><strong aria-current="page">{title}</strong>
        </nav>
      </div>
      <div className="header-actions">
        <div className="search-wrap">
          <label className="search-box">
            <Search size={18} />
            <input ref={searchRef} aria-label="Search pages and workflows" placeholder="Search workspace"
              value={query} onFocus={() => setPanel('search')} onChange={event => { setQuery(event.target.value); setPanel('search') }}
              onKeyDown={event => {
                if (event.key === 'Enter' && matches[0]) {
                  openWorkflow(matches[0]); setPanel(''); setQuery('')
                } else if (event.key === 'Enter' && pages[0]) go(pages[0].id)
              }} />
            <kbd><Command size={11} /> K</kbd>
          </label>
          {panel === 'search' && (
            <div className="popover search-popover">
              <div className="popover-heading">{normalized ? 'Search results' : 'Quick navigation'}</div>
              {!normalized && navigation.map(item => (
                <button className="popover-item" key={item.id} onClick={() => go(item.id)}>
                  {(() => { const Icon = navIcons[item.id]; return <Icon size={17} /> })()}{item.label}
                </button>
              ))}
              {pages.map(item => <button className="popover-item" key={item.id} onClick={() => go(item.id)}><CircleGauge size={17} />{item.label}</button>)}
              {matches.map(item => <button className="popover-item" key={item.id} onClick={() => { openWorkflow(item); setPanel(''); setQuery('') }}><Workflow size={17} />{item.name}<small>Workflow</small></button>)}
              {normalized && !pages.length && !matches.length && <p className="popover-empty">No matching pages or workflows.</p>}
            </div>
          )}
        </div>
        <div className="popover-anchor">
          <button className="icon-button notification-button" aria-label="Notifications" aria-expanded={panel === 'notifications'}
            onClick={() => setPanel(panel === 'notifications' ? '' : 'notifications')}>
            <Bell size={20} />{!notificationsRead && <span className="notification-dot" />}
          </button>
          {panel === 'notifications' && (
            <div className="popover notifications-popover">
              <div className="popover-heading">Notifications</div>
              {notificationsRead ? <p className="popover-empty">You’re all caught up.</p> : <>
                <div className="notification-content"><span className="notice-icon"><Sparkles size={17} /></span>
                  <div><strong>Workspace ready</strong><p>Explore your sample workflows and templates.</p></div>
                </div>
                <button className="popover-item" onClick={() => setNotificationsRead(true)}><Check size={17} />Mark as read</button>
              </>}
            </div>
          )}
        </div>
        <div className="header-divider" />
        <div className="popover-anchor">
          <button className="profile-button" aria-label="User menu" aria-expanded={panel === 'profile'}
            onClick={() => setPanel(panel === 'profile' ? '' : 'profile')}>
            <span className="avatar">AM</span><span className="profile-name">Alex Morgan</span><ChevronDown size={15} />
          </button>
          {panel === 'profile' && (
            <div className="popover profile-popover">
              <div className="profile-info"><strong>Alex Morgan</strong><small>Demo account</small></div>
              <button className="popover-item" onClick={() => go('settings')}><UserRound size={17} />Workspace settings</button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
