import {
  Activity, ArrowRight, CheckCircle2, CircleDot, Clock3, Layers3, Play,
  Plug, Plus, Workflow,
} from 'lucide-react'
import { executions, integrations, templates } from '../data'
import { KindIcon, StatusBadge, WorkflowIllustration } from './Visuals'

function PageHeading({ title, description, children }) {
  return (
    <div className="page-heading">
      <div><h1>{title}</h1><p>{description}</p></div>
      {children}
    </div>
  )
}

export function WorkflowTable({ workflows, openWorkflow, showDescription = true }) {
  return (
    <div className="table-scroll">
      <table className="data-table workflow-table w-full text-left">
        <thead><tr><th>Workflow name</th><th>Status</th><th>Last updated</th><th><span className="sr-only">Open</span></th></tr></thead>
        <tbody>
          {workflows.map(item => (
            <tr key={item.id}>
              <td><button className="workflow-link" onClick={() => openWorkflow(item)}>
                <KindIcon kind={item.kind} /><span><strong>{item.name}</strong>{showDescription && <small>{item.description}</small>}</span>
              </button></td>
              <td><StatusBadge status={item.status} /></td>
              <td className="time-cell">{item.updated}</td>
              <td><button className="row-arrow icon-button" aria-label={`Open ${item.name}`} onClick={() => openWorkflow(item)}><ArrowRight size={17} /></button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function Dashboard({ workflows, navigate, createWorkflow, openWorkflow }) {
  const metrics = [
    { label: 'Total workflows', value: workflows.length, Icon: Workflow, tone: 'violet', page: 'workflows' },
    { label: 'Active workflows', value: workflows.filter(item => item.status === 'Active').length, Icon: CircleDot, tone: 'teal', page: 'workflows' },
    { label: 'Successful runs', value: executions.filter(item => item.status === 'Success').length, Icon: CheckCircle2, tone: 'blue', page: 'executions' },
    { label: 'Connected apps', value: integrations.length, Icon: Plug, tone: 'amber', page: 'integrations' },
  ]
  return (
    <>
      <PageHeading title="Dashboard" description="Your automation workspace at a glance." />
      <section className="hero-panel" aria-labelledby="hero-title">
        <div className="hero-copy">
          <div className="hero-kicker"><span />Workflow builder</div>
          <h2 id="hero-title">Design workflows visually</h2>
          <p>Arrange blocks, connect branches, and configure your automation on the canvas.</p>
          <div className="hero-actions">
            <button className="button button-primary" onClick={() => workflows[0] ? openWorkflow(workflows[0]) : createWorkflow()}><Workflow size={18} />Open builder</button>
            <button className="button button-quiet" onClick={createWorkflow}><Plus size={16} />Create workflow</button>
          </div>
        </div>
        <WorkflowIllustration />
      </section>
      <section className="overview-section" aria-labelledby="overview-title">
        <div className="section-heading"><h2 id="overview-title">Workspace overview</h2><span className="sample-label"><span />Demo data</span></div>
        <div className="metrics-grid">
          {metrics.map(({ label, value, Icon, tone, page }) => (
            <button className="metric-card" key={label} onClick={() => navigate(page)}>
              <span className={`metric-icon art-${tone}`}><Icon size={20} strokeWidth={1.8} /></span>
              <span className="metric-value">{value}</span>
              <span className="metric-label">{label}</span>
            </button>
          ))}
        </div>
      </section>
      <section className="list-panel" aria-labelledby="recent-title">
        <div className="panel-heading">
          <div><h2 id="recent-title">Recent workflows</h2><p>Your latest workspace workflows.</p></div>
          <button className="text-link" onClick={() => navigate('workflows')}>View all <ArrowRight size={16} /></button>
        </div>
        {workflows.length ? <WorkflowTable workflows={workflows.slice(0, 4)} openWorkflow={openWorkflow} /> : <p className="empty-state">No workflows yet. Create one to get started.</p>}
      </section>
    </>
  )
}

export function WorkflowsPage({ workflows, createWorkflow, openWorkflow }) {
  return <>
    <PageHeading title="Workflows" description="Manage the workflows in your workspace.">
      <button className="button button-primary" onClick={createWorkflow}><Plus size={18} />Create workflow</button>
    </PageHeading>
    <section className="list-panel">
      <div className="panel-heading"><div><h2>All workflows</h2><p>{workflows.length} in this workspace</p></div></div>
      {workflows.length ? <WorkflowTable workflows={workflows} openWorkflow={openWorkflow} /> : <p className="empty-state">No workflows yet.</p>}
    </section>
  </>
}

export function TemplatesPage({ onSelectTemplate }) {
  return <>
    <PageHeading title="Templates" description="Start with a simple workflow blueprint." />
    <div className="collection-grid">
      {templates.map(item => <article className="collection-card" key={item.id}>
        <KindIcon kind={item.kind} size={22} /><h2>{item.name}</h2><p>{item.description}</p>
        <button className="text-link" onClick={() => onSelectTemplate(item)}>Use template <ArrowRight size={16} /></button>
      </article>)}
    </div>
  </>
}

export function ExecutionsPage() {
  return <>
    <PageHeading title="Executions" description="Review the sample execution history for this workspace." />
    <section className="list-panel">
      <div className="panel-heading"><div><h2>Run history</h2><p>Recent workflow executions</p></div></div>
      <div className="table-scroll"><table className="data-table">
        <thead><tr><th>Workflow</th><th>Status</th><th>Started</th></tr></thead>
        <tbody>{executions.map(item => <tr key={item.id}>
          <td><span className="inline-item"><Play size={16} />{item.workflow}</span></td>
          <td><StatusBadge status={item.status} /></td><td className="time-cell">{item.time}</td>
        </tr>)}</tbody>
      </table></div>
    </section>
  </>
}

export function IntegrationsPage() {
  return <>
    <PageHeading title="Integrations" description="Explore the sample connections in your workspace." />
    <div className="collection-grid">
      {integrations.map(item => <article className="collection-card" key={item.name}>
        <KindIcon kind={item.kind} size={22} /><h2>{item.name}</h2><p>{item.description}</p>
        <span className="sample-label"><span />Sample connection</span>
      </article>)}
    </div>
  </>
}

export function SettingsPage({ compact, setCompact }) {
  return <>
    <PageHeading title="Settings" description="Manage your local workspace preferences." />
    <section className="list-panel settings-panel">
      <div className="panel-heading"><div><h2>Workspace preferences</h2><p>Changes are saved in this browser.</p></div></div>
      <div className="setting-row"><div className="inline-item"><Layers3 size={19} /><span><strong>Compact sidebar</strong><small>Show navigation icons by default.</small></span></div>
        <button className={`switch ${compact ? 'switch-on' : ''}`} role="switch" aria-label="Compact sidebar" aria-checked={compact} onClick={() => setCompact(!compact)}><span /></button>
      </div>
      <div className="setting-row"><div className="inline-item"><Clock3 size={19} /><span><strong>Workspace mode</strong><small>Local demo workspace</small></span></div><Activity size={18} className="muted" /></div>
    </section>
  </>
}
