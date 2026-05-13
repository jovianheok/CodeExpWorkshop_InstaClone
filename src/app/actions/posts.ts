'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export async function createPost(
  _prevState: { error?: string } | undefined,
  formData: FormData
) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'You must be logged in' }
  }

  const caption = formData.get('caption') as string
  const image = formData.get('image') as File

  if (!image || image.size === 0) {
    return { error: 'Image is required' }
  }

  const fileExt = image.name.split('.').pop()
  const filePath = `${user.id}/${Date.now()}.${fileExt}`

  const { error: uploadError } = await supabase.storage
    .from('post-images')
    .upload(filePath, image)

  if (uploadError) {
    return { error: uploadError.message }
  }

  const { data: urlData } = supabase.storage
    .from('post-images')
    .getPublicUrl(filePath)

  const { error: dbError } = await supabase.from('posts').insert({
    user_id: user.id,
    image_url: urlData.publicUrl,
    caption,
  })

  if (dbError) {
    return { error: dbError.message }
  }

  revalidatePath('/')
  redirect('/')
}

export async function deletePost(postId: string) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'You must be logged in' }
  }

  const { error } = await supabase
    .from('posts')
    .delete()
    .eq('id', postId)
    .eq('user_id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/')
}

export async function toggleLike(postId: string) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { error: 'Not authenticated' }

  const { data: existing } = await supabase
    .from('likes')
    .select('id')
    .eq('post_id', postId)
    .eq('user_id', user.id)
    .single()

  if (existing) {
    await supabase.from('likes').delete().eq('id', existing.id)
  } else {
    await supabase.from('likes').insert({ post_id: postId, user_id: user.id })
  }

  revalidatePath('/')
}

export async function addComment(
  _prevState: { error?: string } | undefined,
  formData: FormData
) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { error: 'Not authenticated' }

  const postId = formData.get('post_id') as string
  const content = formData.get('content') as string

  if (!content?.trim()) return { error: 'Comment cannot be empty' }

  const { error } = await supabase
    .from('comments')
    .insert({ post_id: postId, user_id: user.id, content })

  if (error) return { error: error.message }

  revalidatePath('/')
}
