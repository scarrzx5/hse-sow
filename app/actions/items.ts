'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function createSowItem(formData: FormData) {
  const supabase = await createClient()
  const workStream = formData.get('work_stream') as string

  const { data: item, error } = await supabase
    .from('sow_items')
    .insert({
      title:                  formData.get('title'),
      description:            formData.get('description') || null,
      work_stream:            workStream,
      owner_id:               formData.get('owner_id') || null,
      start_date:             formData.get('start_date') || null,
      target_completion_date: formData.get('target_completion_date') || null,
      status:                 formData.get('status') || 'Not Started',
      importance:             formData.get('importance') || 'Medium',
      is_flagship:            formData.get('is_flagship') === 'true',
      contract_reference:     formData.get('contract_reference') || null,
    })
    .select()
    .single()

  if (error) return { error: error.message }

  // If Strategic Procurement, create the detail record
  if (workStream === 'Strategic Procurement' && item) {
    const { error: detailError } = await supabase
      .from('strategic_procurement_detail')
      .insert({
        sow_item_id:            item.id,
        annual_value_estimate:  formData.get('annual_value_estimate') ? Number(formData.get('annual_value_estimate')) : null,
        site_1:                 formData.get('site_1') || null,
        site_2:                 formData.get('site_2') || null,
        site_3:                 formData.get('site_3') || null,
      })

    if (detailError) return { error: detailError.message, itemId: item.id }
  }

  revalidatePath('/items')
  revalidatePath('/dashboard')
  return { itemId: item.id }
}

export async function updateSowItem(id: string, formData: FormData) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('sow_items')
    .update({
      title:                  formData.get('title'),
      description:            formData.get('description') || null,
      work_stream:            formData.get('work_stream'),
      owner_id:               formData.get('owner_id') || null,
      start_date:             formData.get('start_date') || null,
      target_completion_date: formData.get('target_completion_date') || null,
      status:                 formData.get('status'),
      importance:             formData.get('importance'),
      is_flagship:            formData.get('is_flagship') === 'true',
      contract_reference:     formData.get('contract_reference') || null,
    })
    .eq('id', id)

  if (error) return { error: error.message }

  revalidatePath(`/items/${id}`)
  revalidatePath('/items')
  revalidatePath('/dashboard')
  return {}
}
