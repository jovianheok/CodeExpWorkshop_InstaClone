'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { signup } from '@/app/actions/auth'

export default function SignupPage() {
  const [state, action, pending] = useActionState(signup, undefined)

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="w-full max-w-sm space-y-6 rounded-lg border p-8">
        <h1 className="text-2xl font-bold text-center">Sign Up</h1>

        <form action={action} className="space-y-4">
          <div>
            <input
              name="email"
              type="email"
              placeholder="Email"
              required
              className="w-full rounded border p-3 text-sm"
            />
          </div>
          <div>
            <input
              name="password"
              type="password"
              placeholder="Password (min 6 chars)"
              required
              minLength={6}
              className="w-full rounded border p-3 text-sm"
            />
          </div>
          <div>
            <input
              name="username"
              type="text"
              placeholder="Username"
              required
              className="w-full rounded border p-3 text-sm"
            />
          </div>
          <div>
            <input
              name="full_name"
              type="text"
              placeholder="Full Name"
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
            {pending ? 'Creating account...' : 'Sign Up'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500">
          Already have an account?{' '}
          <Link href="/auth/login" className="text-blue-500">
            Log in
          </Link>
        </p>
      </div>
    </div>
  )
}
