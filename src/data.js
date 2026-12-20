export const navigation = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'workflows', label: 'Workflows' },
  { id: 'templates', label: 'Templates' },
  { id: 'executions', label: 'Executions' },
  { id: 'integrations', label: 'Integrations' },
  { id: 'settings', label: 'Settings' },
]

export const initialWorkflows = [
  { id: 'lead-routing', name: 'Lead routing', description: 'Route new leads to the right team', kind: 'leads', status: 'Active', updated: 'Today, 10:42 AM' },
  { id: 'slack-digest', name: 'Slack daily digest', description: 'Send a daily summary to Slack', kind: 'messages', status: 'Active', updated: 'Today, 9:18 AM' },
  { id: 'invoice-sync', name: 'Invoice sync', description: 'Keep invoice records in sync', kind: 'billing', status: 'Draft', updated: 'Yesterday, 4:36 PM' },
  { id: 'weekly-report', name: 'Weekly report', description: 'Compile weekly workspace metrics', kind: 'reports', status: 'Draft', updated: 'Yesterday, 11:05 AM' },
]

export const templates = [
  { id: 'lead', name: 'Lead routing', description: 'Route incoming leads based on their details.', kind: 'leads' },
  { id: 'digest', name: 'Team digest', description: 'Share a daily summary with your team.', kind: 'messages' },
  { id: 'report', name: 'Weekly reporting', description: 'Bring your weekly metrics into one report.', kind: 'reports' },
]

export const integrations = [
  { name: 'Slack', description: 'Team messaging', kind: 'messages' },
  { name: 'Google Sheets', description: 'Spreadsheet data', kind: 'reports' },
  { name: 'Webhooks', description: 'HTTP event triggers', kind: 'leads' },
]

export const executions = [
  { id: 'run-109', workflow: 'Lead routing', status: 'Success', time: 'Today, 10:42 AM' },
  { id: 'run-108', workflow: 'Slack daily digest', status: 'Success', time: 'Today, 9:18 AM' },
  { id: 'run-107', workflow: 'Lead routing', status: 'Success', time: 'Yesterday, 5:12 PM' },
  { id: 'run-106', workflow: 'Lead routing', status: 'Failed', time: 'Yesterday, 3:21 PM' },
  { id: 'run-105', workflow: 'Slack daily digest', status: 'Success', time: 'Yesterday, 9:18 AM' },
  { id: 'run-104', workflow: 'Lead routing', status: 'Success', time: 'Dec 16, 4:08 PM' },
  { id: 'run-103', workflow: 'Lead routing', status: 'Success', time: 'Dec 16, 1:34 PM' },
  { id: 'run-102', workflow: 'Slack daily digest', status: 'Success', time: 'Dec 16, 9:18 AM' },
  { id: 'run-101', workflow: 'Lead routing', status: 'Success', time: 'Dec 15, 2:11 PM' },
]

export function readLocal(key, fallback) {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : fallback
  } catch {
    return fallback
  }
}

export function writeLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // The workspace remains usable when browser storage is unavailable.
  }
}
