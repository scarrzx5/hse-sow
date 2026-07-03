'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export async function createStaff(formData: FormData) {
  const supabase = await createClient()

  const { data: member, error } = await supabase
    .from('staff')
    .insert({
      name:  formData.get('name'),
      grade: formData.get('grade'),
      email: formData.get('email'),
    })
    .select()
    .single()

  if (error) return { error: error.message }

  revalidatePath('/team')
  return { id: member.id }
}
