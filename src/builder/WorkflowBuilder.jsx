import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ReactFlow, ReactFlowProvider, Background, BackgroundVariant, Controls, Handle, MarkerType, Position,
  addEdge, applyEdgeChanges, applyNodeChanges, useReactFlow,
} from '@xyflow/react'
import {
  ArrowLeft, Check, ChevronDown, ChevronRight, CircleHelp, Layers3, PanelLeft,
  PanelRight, Plus, Search, Settings2, Trash2, X,
} from 'lucide-react'
import { BrandMark } from '../components/Visuals'
import { blocks, exampleGraph, getBlock, makeNode, serializeGraph } from './blocks'
import '@xyflow/react/dist/style.css'
import './builder.css'

function BlockNode({ data, selected }) {
  const block = getBlock(data.blockId)
  const Icon = block.Icon
  const isCondition = block.id === 'condition'
  return (
    <div className={`block-node tone-${block.tone} ${selected ? 'node-selected' : ''} ${data.enabled === false ? 'node-disabled' : ''}`}>
      {block.type !== 'Trigger' && <Handle type="target" position={Position.Left} />}
      <span className="block-node-icon"><Icon size={19} strokeWidth={1.8} /></span>
      <div className="block-node-copy"><small>{block.type}</small><strong>{data.label}</strong></div>
      {isCondition ? <>
        <Handle type="source" position={Position.Right} id="true" style={{ top: '32%' }} />
        <Handle type="source" position={Position.Right} id="false" style={{ top: '72%' }} />
      </> : <Handle type="source" position={Position.Right} />}
    </div>
  )
}

const nodeTypes = { workflowBlock: BlockNode }
const edgeStyle = { stroke: '#8278c7', strokeWidth: 1.8 }
const defaultEdgeOptions = {
  type: 'smoothstep',
  style: edgeStyle,
  markerEnd: { type: MarkerType.ArrowClosed, color: '#8278c7' },
}

function BlockLibrary({ onAdd, onClose }) {
  const [search, setSearch] = useState('')
  const [closed, setClosed] = useState([])
  const filtered = blocks.filter(block => `${block.label} ${block.type} ${block.category}`.toLowerCase().includes(search.toLowerCase().trim()))
  return (
    <aside className="builder-panel block-library" aria-label="Block library">
      <div className="builder-panel-heading"><div><Layers3 size={18} /><h2>Block library</h2></div>
        <button className="builder-icon-button" aria-label="Close block library" onClick={onClose}><X size={17} /></button>
      </div>
      <label className="block-search"><Search size={16} /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search blocks..." aria-label="Search blocks" /></label>
      <div className="library-scroll">
        {['Triggers', 'Actions', 'Logic'].map(category => {
          const group = filtered.filter(block => block.category === category)
          if (!group.length) return null
          const isClosed = closed.includes(category) && !search
          return <section className="block-group" key={category}>
            <button className="group-heading" aria-expanded={!isClosed} onClick={() => setClosed(previous =>
              previous.includes(category) ? previous.filter(item => item !== category) : [...previous, category])}>
              {isClosed ? <ChevronRight size={15} /> : <ChevronDown size={15} />}{category}<span>{group.length}</span>
            </button>
            {!isClosed && <div className="block-grid">{group.map(block => {
              const Icon = block.Icon
              return <button className={`library-block tone-${block.tone}`} key={block.id}
                draggable onDragStart={event => {
                  event.dataTransfer.setData('application/flowmate-block', block.id)
                  event.dataTransfer.effectAllowed = 'move'
                }} onClick={() => onAdd(block.id)} title={`Add ${block.label}`}>
                <span className="library-block-icon"><Icon size={19} strokeWidth={1.8} /></span><span>{block.label}</span>
              </button>
            })}</div>}
          </section>
        })}
        {!filtered.length && <p className="library-empty">No blocks match your search.</p>}
      </div>
      <div className="library-hint"><CircleHelp size={15} />Drag a block onto the canvas or select it to add.</div>
    </aside>
  )
}

function Properties({ node, nodeCount, edgeCount, status, onStatus, onUpdate, onDelete, onClose }) {
  const block = node ? getBlock(node.data.blockId) : null
  const Icon = block?.Icon
  return (
    <aside className="builder-panel properties-panel" aria-label="Properties">
      <div className="builder-panel-heading"><div><Settings2 size={18} /><h2>Properties</h2></div>
        <button className="builder-icon-button" aria-label="Close properties" onClick={onClose}><X size={17} /></button>
      </div>
      <div className="properties-scroll">
        <label className="property-label workflow-status-label">Workflow status
          <select value={status} onChange={event => onStatus(event.target.value)}>
            <option value="Draft">Draft</option><option value="Active">Active</option>
          </select>
        </label>
        {node && block ? <>
          <div className={`selected-block-heading tone-${block.tone}`}><span className="block-node-icon"><Icon size={20} /></span>
            <div><small>Selected block</small><strong>{block.type}</strong></div>
          </div>
          <div className="property-section">
            <label className="property-label">Block name
              <input value={node.data.label} maxLength={60} onChange={event => onUpdate({ label: event.target.value })} />
            </label>
            <label className="property-label">Description
              <textarea value={node.data.description || ''} placeholder="Add a description" maxLength={240}
                onChange={event => onUpdate({ description: event.target.value })} />
            </label>
            <label className="property-toggle"><span><strong>Enabled</strong><small>Include this block in the workflow</small></span>
              <input type="checkbox" checked={node.data.enabled !== false} onChange={event => onUpdate({ enabled: event.target.checked })} />
            </label>
          </div>
          <div className="property-section">
            <h3>Configuration</h3>
            {block.fields.map(field => <label className="property-label" key={field.key}>{field.label}
              {field.options ? <select value={node.data.config?.[field.key] || field.options[0]}
                onChange={event => onUpdate({ config: { ...node.data.config, [field.key]: event.target.value } })}>
                {field.options.map(option => <option key={option}>{option}</option>)}
              </select> : <input value={node.data.config?.[field.key] || ''} placeholder={field.placeholder}
                onChange={event => onUpdate({ config: { ...node.data.config, [field.key]: event.target.value } })} />}
            </label>)}
          </div>
          <div className="property-section"><button className="delete-block" onClick={onDelete}><Trash2 size={16} />Delete block</button></div>
        </> : <>
          <div className="property-section">
            <h3>Workflow overview</h3>
            <p className="property-help">Select a block on the canvas to edit its properties.</p>
            <div className="overview-count"><span>Blocks</span><strong>{nodeCount}</strong></div>
            <div className="overview-count"><span>Connections</span><strong>{edgeCount}</strong></div>
          </div>
          <div className="property-section"><h3>Canvas tips</h3>
            <p className="property-help">Add blocks from the library. Drag between connection handles to link them. Select a block or connection and press Delete to remove it.</p>
          </div>
        </>}
      </div>
    </aside>
  )
}

function BuilderCanvas({ workflow, onSave, onRename, onStatus, onExit }) {
  const [initial] = useState(() => workflow.graph || exampleGraph(workflow))
  const [selectedId, setSelectedId] = useState(() => window.innerWidth >= 1000
    ? (initial.nodes.find(node => node.data.blockId === 'condition') || initial.nodes[0])?.id || null : null)
  const [nodes, setNodes] = useState(() => initial.nodes.map(node => ({ ...node, selected: node.id === selectedId })))
  const [edges, setEdges] = useState(initial.edges)
  const [dirty, setDirty] = useState(false)
  const [name, setName] = useState(workflow.name)
  const [libraryOpen, setLibraryOpen] = useState(() => window.innerWidth >= 1000)
  const [propertiesOpen, setPropertiesOpen] = useState(() => window.innerWidth >= 1000)
  const canvasRef = useRef(null)
  const dirtyRef = useRef(false)
  const graphRef = useRef(null)
  const { screenToFlowPosition } = useReactFlow()
  graphRef.current = serializeGraph(nodes, edges)
  const selected = useMemo(() => nodes.find(node => node.id === selectedId), [nodes, selectedId])

  const markDirty = useCallback(() => { dirtyRef.current = true; setDirty(true) }, [])
  const save = useCallback(() => {
    onSave(workflow.id, graphRef.current)
    dirtyRef.current = false
    setDirty(false)
  }, [onSave, workflow.id])
  useEffect(() => {
    if (!dirty) return
    const timeout = window.setTimeout(save, 650)
    return () => window.clearTimeout(timeout)
  }, [dirty, nodes, edges, save])
  useEffect(() => {
    return () => { if (dirtyRef.current) onSave(workflow.id, graphRef.current) }
  }, [onSave, workflow.id])
  useEffect(() => {
    function onKey(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
        event.preventDefault()
        save()
      }
    }
    function beforeUnload(event) {
      if (dirtyRef.current) { event.preventDefault(); event.returnValue = '' }
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('beforeunload', beforeUnload)
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('beforeunload', beforeUnload) }
  }, [save])

  const onNodesChange = useCallback(changes => {
    setNodes(previous => applyNodeChanges(changes, previous))
    for (const change of changes) {
      if (change.type === 'select' && change.selected) setSelectedId(change.id)
      if (change.type === 'select' && !change.selected) setSelectedId(previous => previous === change.id ? null : previous)
      if (change.type === 'remove') setSelectedId(previous => previous === change.id ? null : previous)
    }
    if (changes.some(change => ['position', 'remove', 'add'].includes(change.type))) markDirty()
  }, [markDirty])
  const onEdgesChange = useCallback(changes => {
    setEdges(previous => applyEdgeChanges(changes, previous))
    if (changes.some(change => ['remove', 'add', 'replace'].includes(change.type))) markDirty()
  }, [markDirty])
  const onConnect = useCallback(connection => {
    if (connection.source === connection.target) return
    const label = connection.sourceHandle === 'true' ? 'True' : connection.sourceHandle === 'false' ? 'False' : undefined
    setEdges(previous => addEdge({ ...connection, label }, previous))
    markDirty()
  }, [markDirty])

  function addBlock(id, point) {
    if (!blocks.some(block => block.id === id)) return
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return
    const offset = (nodes.length % 5) * 18
    const position = screenToFlowPosition(point || { x: rect.left + rect.width / 2 + offset - 90, y: rect.top + rect.height / 2 + offset })
    const nodeId = globalThis.crypto?.randomUUID?.() || `block-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    const node = makeNode(id, position, nodeId)
    node.selected = true
    setNodes(previous => [...previous.map(item => ({ ...item, selected: false })), node])
    setSelectedId(nodeId)
    setPropertiesOpen(true)
    if (window.innerWidth < 1000) setLibraryOpen(false)
    markDirty()
  }
  function updateNode(patch) {
    setNodes(previous => previous.map(node => node.id === selectedId ? { ...node, data: { ...node.data, ...patch } } : node))
    markDirty()
  }
  function deleteNode() {
    setNodes(previous => previous.filter(node => node.id !== selectedId))
    setEdges(previous => previous.filter(edge => edge.source !== selectedId && edge.target !== selectedId))
    setSelectedId(null)
    markDirty()
  }
  function commitName() {
    const next = name.trim()
    if (next) { setName(next); if (next !== workflow.name) onRename(workflow.id, next) }
    else setName(workflow.name)
  }
  function exit() { commitName(); if (dirtyRef.current) save(); onExit() }

  return (
    <div className="builder-shell">
      <header className="builder-header">
        <div className="builder-brand"><BrandMark size={34} /><span>FLOWMATE</span></div>
        <span className="builder-header-divider" />
        <button className="builder-icon-button" onClick={exit} aria-label="Back to workflows" title="Back to workflows"><ArrowLeft size={19} /></button>
        <div className="builder-title"><small>Workflow builder</small>
          <input aria-label="Workflow name" value={name} maxLength={80} onChange={event => setName(event.target.value)}
            onBlur={commitName} onKeyDown={event => { if (event.key === 'Enter') event.currentTarget.blur() }} />
        </div>
        <div className="builder-header-actions">
          <span className="save-indicator"><Check size={14} />{dirty ? 'Saving…' : 'Saved locally'}</span>
          <button className="builder-icon-button panel-toggle" aria-label="Toggle block library" aria-pressed={libraryOpen} onClick={() => {
            setLibraryOpen(!libraryOpen)
            if (!libraryOpen && window.innerWidth < 1000) setPropertiesOpen(false)
          }}><PanelLeft size={19} /></button>
          <button className="builder-icon-button panel-toggle" aria-label="Toggle properties" aria-pressed={propertiesOpen} onClick={() => {
            setPropertiesOpen(!propertiesOpen)
            if (!propertiesOpen && window.innerWidth < 1000) setLibraryOpen(false)
          }}><PanelRight size={19} /></button>
          <button className="button button-primary builder-save" onClick={save}>Save workflow</button>
        </div>
      </header>
      <div className="builder-body">
        {libraryOpen && <BlockLibrary onAdd={addBlock} onClose={() => setLibraryOpen(false)} />}
        <div className="builder-canvas" ref={canvasRef} onDragOver={event => { event.preventDefault(); event.dataTransfer.dropEffect = 'move' }}
          onDrop={event => {
            event.preventDefault()
            addBlock(event.dataTransfer.getData('application/flowmate-block'), { x: event.clientX, y: event.clientY })
          }}>
          <ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes} onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange} onConnect={onConnect} defaultEdgeOptions={defaultEdgeOptions}
            connectionLineStyle={edgeStyle} fitView fitViewOptions={{ padding: .18, maxZoom: 1 }}
            minZoom={.2} maxZoom={2} deleteKeyCode={['Backspace', 'Delete']}
            onNodeClick={(_event, node) => { setSelectedId(node.id); setPropertiesOpen(true); if (window.innerWidth < 1000) setLibraryOpen(false) }}
            onPaneClick={() => setSelectedId(null)} onEdgeClick={() => setSelectedId(null)}
            onNodeDragStart={(_event, node) => setSelectedId(node.id)}>
            <Background variant={BackgroundVariant.Dots} gap={22} size={1.2} color="#35405a" />
            <Controls position="bottom-center" showInteractive={false} />
          </ReactFlow>
          {!nodes.length && <div className="canvas-empty"><Plus size={22} /><strong>Start your workflow</strong><span>Add a block from the library to begin.</span>
            {!libraryOpen && <button className="button button-secondary" onClick={() => setLibraryOpen(true)}>Open block library</button>}
          </div>}
          <div className="canvas-caption"><span />Workflow canvas</div>
        </div>
        {propertiesOpen && <Properties node={selected} nodeCount={nodes.length} edgeCount={edges.length}
          status={workflow.status} onStatus={status => onStatus(workflow.id, status)}
          onUpdate={updateNode} onDelete={deleteNode} onClose={() => setPropertiesOpen(false)} />}
      </div>
    </div>
  )
}

export function WorkflowBuilder(props) {
  return <ReactFlowProvider><BuilderCanvas {...props} /></ReactFlowProvider>
}
