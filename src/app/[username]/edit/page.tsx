'use client'

import { useActionState } from 'react'
import { useParams } from 'next/navigation'
import { updateProfile } from '@/app/actions/auth'

export default function EditProfilePage() {
  const params = useParams()
  const username = params.username as string
  const [state, action, pending] = useActionState(updateProfile, undefined)

  return (
    <div className="mx-auto max-w-sm space-y-6 p-8">
      <h1 className="text-2xl font-bold">Edit Profile</h1>

      <form action={action} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Username</label>
          <input
            value={username}
            disabled
            className="w-full rounded border p-3 text-sm bg-gray-100"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Full Name</label>
          <input
            name="full_name"
            type="text"
            placeholder="Your full name"
            className="w-full rounded border p-3 text-sm"
          />
        </div>

        {state?.error && (
          <p className="text-sm text-red-500">{state.error}</p>
        )}

        <button
          disabled={pending}
          className="w-full rounded bg-blue-500 p-3 text-sm font-semibold text-white disabled:opacity-50"
        >
          {pending ? 'Saving...' : 'Save'}
        </button>
      </form>
    </div>
  )
}
