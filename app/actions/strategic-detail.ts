'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function upsertStrategicDetail(itemId: string, formData: FormData) {
  const supabase = await createClient()

  const payload = {
    sow_item_id:            itemId,
    annual_value_estimate:  formData.get('annual_value_estimate') ? Number(formData.get('annual_value_estimate')) : null,
    site_1:                 formData.get('site_1') || null,
    site_2:                 formData.get('site_2') || null,
    site_3:                 formData.get('site_3') || null,
    value_score:            formData.get('value_score') ? Number(formData.get('value_score')) : null,
    service_impact_score:   formData.get('service_impact_score') ? Number(formData.get('service_impact_score')) : null,
    contract_expiry_score:  formData.get('contract_expiry_score') ? Number(formData.get('contract_expiry_score')) : null,
    supplier_market_score:  formData.get('supplier_market_score') ? Number(formData.get('supplier_market_score')) : null,
    complexity_score:       formData.get('complexity_score') ? Number(formData.get('complexity_score')) : null,
    audit_exposure_score:   formData.get('audit_exposure_score') ? Number(formData.get('audit_exposure_score')) : null,
  }

  const { error } = await supabase
    .from('strategic_procurement_detail')
    .upsert(payload, { onConflict: 'sow_item_id' })

  if (error) return { error: error.message }

  revalidatePath(`/items/${itemId}`)
  revalidatePath('/priorities')
  return {}
}
