export type WorkStream =
  | 'Strategic Procurement'
  | 'Compliance Improvement'
  | 'P2P'
  | 'Communications'
  | 'Ad Hoc'

export type Status =
  | 'Not Started'
  | 'In Progress'
  | 'On Hold'
  | 'Complete'
  | 'Cancelled'

export type Importance = 'Low' | 'Medium' | 'High' | 'Flagship'

export interface Staff {
  id: string
  name: string
  grade: string
  email: string
  created_at: string
}

export interface SowItem {
  id: string
  title: string
  description: string | null
  work_stream: WorkStream
  owner_id: string | null
  start_date: string | null
  target_completion_date: string | null
  status: Status
  importance: Importance
  is_flagship: boolean
  contract_reference: string | null
  created_at: string
  updated_at: string
}

export interface SowItemWithRelations extends SowItem {
  owner: Staff | null
  strategic_procurement_detail: StrategicProcurementDetail | null
  sow_updates: SowUpdateWithAuthor[]
}

export interface StrategicProcurementDetail {
  id: string
  sow_item_id: string
  annual_value_estimate: number | null
  site_1: string | null
  site_2: string | null
  site_3: string | null
  value_score: number | null
  service_impact_score: number | null
  contract_expiry_score: number | null
  supplier_market_score: number | null
  complexity_score: number | null
  audit_exposure_score: number | null
  risk_score: number | null
}

export interface SowUpdate {
  id: string
  sow_item_id: string
  update_text: string
  author_id: string | null
  status_at_time: string | null
  created_at: string
}

export interface SowUpdateWithAuthor extends SowUpdate {
  author: Staff | null
}

export interface SowItemWithOwner extends SowItem {
  owner: Staff | null
  strategic_procurement_detail: Pick<StrategicProcurementDetail, 'risk_score'> | null
  sow_updates: Pick<SowUpdate, 'update_text' | 'created_at'>[]
}

// Used by priority calculator
export interface PrioritisedItem {
  item: SowItemWithOwner
  score: number
  reason: string
}
