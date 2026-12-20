import { Activity, ArrowRight, BarChart3, Filter, GitBranch, MessageSquare, ReceiptText, Zap } from 'lucide-react'

const kindIcons = {
  leads: GitBranch,
  messages: MessageSquare,
  billing: ReceiptText,
  reports: BarChart3,
}

export function BrandMark({ size = 38 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="brand-gradient" x1="2" y1="0" x2="38" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="#A89BFF" />
          <stop offset="1" stopColor="#7666F4" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill="url(#brand-gradient)" />
      <path d="M9 11h23l-5.5 6.5H14.4L9 11Zm0 9h17l-5.5 6.5h-6V32L9 26.5V20Z" fill="#10182A" />
    </svg>
  )
}

export function KindIcon({ kind, size = 19 }) {
  const Icon = kindIcons[kind] || Activity
  return <span className={`kind-icon kind-${kind || 'default'}`}><Icon size={size} strokeWidth={1.8} /></span>
}

export function StatusBadge({ status }) {
  const tone = { Active: 'success', Success: 'success', Failed: 'error', Draft: 'neutral' }[status] || 'neutral'
  return <span className={`status-badge status-${tone}`}><span />{status}</span>
}

export function WorkflowIllustration() {
  const nodes = [
    { label: 'Trigger', Icon: Zap, tone: 'violet' },
    { label: 'Condition', Icon: Filter, tone: 'teal' },
    { label: 'Action', Icon: ArrowRight, tone: 'blue' },
  ]
  return (
    <div className="workflow-art" aria-hidden="true">
      <svg className="art-lines" viewBox="0 0 440 180" preserveAspectRatio="none">
        <path d="M111 111 H133 Q147 111 147 96 V72 Q147 58 161 58 H177" />
        <path d="M255 58 H276 Q290 58 290 73 V96 Q290 111 304 111 H322" />
      </svg>
      {nodes.map(({ label, Icon, tone }, index) => (
        <div className={`art-node art-node-${index} art-${tone}`} key={label}>
          <span className="art-node-icon"><Icon size={19} strokeWidth={2} /></span>
          <span>{label}</span>
        </div>
      ))}
    </div>
  )
}
