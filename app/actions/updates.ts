'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function addSowUpdate(
  itemId: string,
  formData: FormData
) {
  const supabase = await createClient()

  // Fetch current status to record it in the update
  const { data: item } = await supabase
    .from('sow_items')
    .select('status')
    .eq('id', itemId)
    .single()

  const { error } = await supabase.from('sow_updates').insert({
    sow_item_id:    itemId,
    update_text:    formData.get('update_text'),
    author_id:      formData.get('author_id') || null,
    status_at_time: item?.status ?? null,
  })

  if (error) return { error: error.message }

  revalidatePath(`/items/${itemId}`)
  revalidatePath('/team')
  return {}
}
