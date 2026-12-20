import { StrictMode, useCallback, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { X } from 'lucide-react'
import { Header, Sidebar } from './components/Shell'
import {
  Dashboard, ExecutionsPage, IntegrationsPage, SettingsPage, TemplatesPage, WorkflowsPage,
} from './components/Pages'
import { WorkflowBuilder } from './builder/WorkflowBuilder'
import { exampleGraph } from './builder/blocks'
import { initialWorkflows, navigation, readLocal, writeLocal } from './data'
import './styles.css'

function currentPage() {
  const id = window.location.hash.slice(1)
  if (id.startsWith('builder/')) return 'workflows'
  return navigation.some(item => item.id === id) ? id : 'dashboard'
}

function currentBuilder() {
  const hash = window.location.hash.slice(1)
  if (!hash.startsWith('builder/')) return null
  try { return decodeURIComponent(hash.slice(8)) } catch { return null }
}

function Dialog({ title, onClose, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    dialog.querySelector('input')?.focus()
    return () => dialog.close()
  }, [])
  return (
    <dialog ref={ref} className="dialog" onCancel={onClose} aria-labelledby="dialog-title"
      onClick={event => { if (event.target === event.currentTarget) onClose() }}>
      <div className="dialog-inner">
        <div className="dialog-heading"><h2 id="dialog-title">{title}</h2>
          <button className="icon-button" aria-label="Close dialog" onClick={onClose}><X size={19} /></button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

function CreateDialog({ template, onClose, onCreate }) {
  const [name, setName] = useState(template?.name || '')
  const [description, setDescription] = useState(template?.description || '')
  return (
    <Dialog title={template ? 'Create from template' : 'Create workflow'} onClose={onClose}>
      <p className="dialog-description">Add a draft to your local workspace.</p>
      <form onSubmit={event => {
        event.preventDefault()
        if (name.trim()) onCreate({ name: name.trim(), description: description.trim(), kind: template?.kind || 'leads', fromTemplate: Boolean(template) })
      }}>
        <label className="field-label">Workflow name
          <input autoFocus required maxLength={80} placeholder="e.g. Customer onboarding" value={name} onChange={event => setName(event.target.value)} />
        </label>
        <label className="field-label">Description <span className="optional">Optional</span>
          <textarea maxLength={160} placeholder="What should this workflow do?" value={description} onChange={event => setDescription(event.target.value)} />
        </label>
        <div className="dialog-actions">
          <button type="button" className="button button-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="button button-primary" disabled={!name.trim()}>Create draft</button>
        </div>
      </form>
    </Dialog>
  )
}

function App() {
  const [page, setPage] = useState(currentPage)
  const [builderId, setBuilderId] = useState(currentBuilder)
  const [collapsed, setCollapsed] = useState(() => readLocal('flowmate.compact', false) === true)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [notificationsRead, setNotificationsRead] = useState(() => readLocal('flowmate.read', false) === true)
  const [workflows, setWorkflows] = useState(() => {
    const stored = readLocal('flowmate.workflows', initialWorkflows)
    return Array.isArray(stored) && stored.every(item => item && typeof item.id === 'string' && typeof item.name === 'string' && typeof item.status === 'string') ? stored : initialWorkflows
  })
  const [modal, setModal] = useState(null)

  useEffect(() => {
    function onHashChange() { setPage(currentPage()); setBuilderId(currentBuilder()); setMobileOpen(false) }
    function onKey(event) { if (event.key === 'Escape') setMobileOpen(false) }
    window.addEventListener('hashchange', onHashChange)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('hashchange', onHashChange)
      window.removeEventListener('keydown', onKey)
    }
  }, [])
  useEffect(() => { writeLocal('flowmate.compact', collapsed) }, [collapsed])
  useEffect(() => { writeLocal('flowmate.read', notificationsRead) }, [notificationsRead])
  useEffect(() => { writeLocal('flowmate.workflows', workflows) }, [workflows])

  function navigate(id) {
    setPage(id)
    setBuilderId(null)
    window.location.hash = id
    setMobileOpen(false)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  function openWorkflow(item) {
    setPage('workflows')
    setBuilderId(item.id)
    window.location.hash = `builder/${encodeURIComponent(item.id)}`
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  function createWorkflow({ fromTemplate, ...values }) {
    const id = globalThis.crypto?.randomUUID?.() ?? `local-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
    const item = { ...values, id, status: 'Draft', updated: 'Just now' }
    item.graph = fromTemplate ? exampleGraph(item) : { nodes: [], edges: [] }
    setWorkflows(previous => [item, ...previous])
    setModal(null)
    openWorkflow(item)
  }
  const saveGraph = useCallback((id, graph) => {
    setWorkflows(previous => previous.map(item => item.id === id ? { ...item, graph, updated: 'Just now' } : item))
  }, [])
  const renameWorkflow = useCallback((id, name) => {
    setWorkflows(previous => previous.map(item => item.id === id ? { ...item, name, updated: 'Just now' } : item))
  }, [])
  const setWorkflowStatus = useCallback((id, status) => {
    setWorkflows(previous => previous.map(item => item.id === id ? { ...item, status, updated: 'Just now' } : item))
  }, [])
  const selected = workflows.find(item => item.id === builderId)
  const create = () => setModal({ type: 'create' })
  const pages = {
    dashboard: <Dashboard workflows={workflows} navigate={navigate} createWorkflow={create} openWorkflow={openWorkflow} />,
    workflows: <WorkflowsPage workflows={workflows} createWorkflow={create} openWorkflow={openWorkflow} />,
    templates: <TemplatesPage onSelectTemplate={template => setModal({ type: 'create', template })} />,
    executions: <ExecutionsPage />,
    integrations: <IntegrationsPage />,
    settings: <SettingsPage compact={collapsed} setCompact={setCollapsed} />,
  }
  if (selected) return <WorkflowBuilder key={selected.id} workflow={selected} onSave={saveGraph}
    onRename={renameWorkflow} onStatus={setWorkflowStatus} onExit={() => navigate('workflows')} />
  return (
    <div className="flex min-h-screen">
      <a className="skip-link" href="#main-content" onClick={event => {
        event.preventDefault()
        document.getElementById('main-content')?.focus()
      }}>Skip to content</a>
      <Sidebar page={page} navigate={navigate} collapsed={collapsed} setCollapsed={setCollapsed}
        mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <div className="min-w-0 flex-1">
        <Header page={page} navigate={navigate} workflows={workflows} openWorkflow={openWorkflow}
          setMobileOpen={setMobileOpen} notificationsRead={notificationsRead} setNotificationsRead={setNotificationsRead} />
        <main id="main-content" tabIndex={-1} className="main-content mx-auto w-full">{pages[page]}</main>
      </div>
      {modal?.type === 'create' && <CreateDialog template={modal.template} onClose={() => setModal(null)} onCreate={createWorkflow} />}
    </div>
  )
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)
