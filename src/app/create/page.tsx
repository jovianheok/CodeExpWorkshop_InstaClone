'use client'

import { useActionState } from 'react'
import { createPost } from '@/app/actions/posts'

export default function CreatePostPage() {
  const [state, action, pending] = useActionState(createPost, undefined)

  return (
    <div className="mx-auto max-w-lg space-y-6 p-8">
      <h1 className="text-2xl font-bold">Create Post</h1>

      <form action={action} className="space-y-4">
        <div>
          <input
            name="image"
            type="file"
            accept="image/*"
            required
            className="w-full text-sm"
          />
        </div>
        <div>
          <textarea
            name="caption"
            placeholder="Write a caption..."
            rows={3}
            className="w-full rounded border p-3 text-sm resize-none"
          />
        </div>

        {state?.error && (
          <p className="text-sm text-red-500">{state.error}</p>
        )}

        <button
          disabled={pending}
          className="w-full rounded bg-blue-500 p-3 text-sm font-semibold text-white disabled:opacity-50"
        >
          {pending ? 'Uploading...' : 'Share'}
        </button>
      </form>
    </div>
  )
}
