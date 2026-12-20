import { Braces, Clock3, Filter, Globe, Mail, MessageSquare, Radio, Timer, Webhook } from 'lucide-react'

export const blocks = [
  { id: 'webhook', label: 'Webhook', category: 'Triggers', type: 'Trigger', Icon: Webhook, tone: 'violet', fields: [{ key: 'path', label: 'Endpoint path', placeholder: '/incoming' }] },
  { id: 'schedule', label: 'Schedule', category: 'Triggers', type: 'Trigger', Icon: Radio, tone: 'violet', fields: [{ key: 'schedule', label: 'Schedule', placeholder: 'Every day at 09:00' }] },
  { id: 'message', label: 'Send message', category: 'Actions', type: 'Action', Icon: MessageSquare, tone: 'teal', fields: [{ key: 'channel', label: 'Channel', placeholder: '#team' }, { key: 'message', label: 'Message', placeholder: 'Enter message text' }] },
  { id: 'email', label: 'Send email', category: 'Actions', type: 'Action', Icon: Mail, tone: 'blue', fields: [{ key: 'to', label: 'Recipient', placeholder: 'team@example.com' }, { key: 'subject', label: 'Subject', placeholder: 'Notification' }] },
  { id: 'http', label: 'HTTP request', category: 'Actions', type: 'Action', Icon: Globe, tone: 'blue', fields: [{ key: 'method', label: 'Method', options: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] }, { key: 'url', label: 'URL', placeholder: 'https://example.com' }] },
  { id: 'condition', label: 'Condition', category: 'Logic', type: 'Condition', Icon: Filter, tone: 'amber', fields: [{ key: 'expression', label: 'Expression', placeholder: 'payload.priority === "high"' }] },
  { id: 'delay', label: 'Delay', category: 'Logic', type: 'Delay', Icon: Timer, tone: 'amber', fields: [{ key: 'seconds', label: 'Delay in seconds', placeholder: '60' }] },
  { id: 'transform', label: 'Transform', category: 'Logic', type: 'Transform', Icon: Braces, tone: 'pink', fields: [{ key: 'mapping', label: 'Mapping', placeholder: '{"name": "payload.name"}' }] },
]

export function getBlock(id) {
  return blocks.find(block => block.id === id) || blocks[0]
}

export function makeNode(blockId, position, id, overrides = {}) {
  const block = getBlock(blockId)
  return {
    id, type: 'workflowBlock', position,
    data: { blockId: block.id, label: block.label, description: '', config: {}, ...overrides },
  }
}

export function exampleGraph(workflow) {
  const action = workflow.kind === 'messages' ? 'message' : workflow.kind === 'billing' ? 'http' : 'email'
  const nodes = [
    makeNode('webhook', { x: 0, y: 120 }, 'start', { label: 'Receive event', config: { path: '/incoming' } }),
    makeNode('condition', { x: 220, y: 120 }, 'check', { label: 'Check event', config: { expression: 'payload.valid === true' } }),
    makeNode(action, { x: 440, y: 0 }, 'action', { label: workflow.name, description: workflow.description || '' }),
    makeNode('transform', { x: 440, y: 240 }, 'fallback', { label: 'Format event' }),
    makeNode('message', { x: 660, y: 0 }, 'notify', { label: 'Notify team' }),
  ]
  const edges = [
    { id: 'e1', source: 'start', target: 'check' },
    { id: 'e2', source: 'check', sourceHandle: 'true', target: 'action', label: 'True' },
    { id: 'e3', source: 'check', sourceHandle: 'false', target: 'fallback', label: 'False' },
    { id: 'e4', source: 'action', target: 'notify' },
  ]
  return { nodes, edges }
}

export function serializeGraph(nodes, edges) {
  return {
    nodes: nodes.map(({ id, type, position, data }) => ({ id, type, position, data })),
    edges: edges.map(({ id, source, target, sourceHandle, targetHandle, label }) => ({ id, source, target, sourceHandle, targetHandle, label })),
  }
}
