import type { WorkStream, Status, Importance } from './types'

export const WORK_STREAMS: WorkStream[] = [
  'Strategic Procurement',
  'Compliance Improvement',
  'P2P',
  'Communications',
  'Ad Hoc',
]

export const STATUSES: Status[] = [
  'Not Started',
  'In Progress',
  'On Hold',
  'Complete',
  'Cancelled',
]

export const IMPORTANCES: Importance[] = ['Low', 'Medium', 'High', 'Flagship']
