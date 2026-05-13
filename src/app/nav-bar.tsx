import { createClient } from '@/lib/supabase/server'
import { logout } from '@/app/actions/auth'
import Link from 'next/link'

export default async function NavBar() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('username')
    .eq('id', user.id)
    .single()

  return (
    <nav className="border-b bg-white">
      <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-xl font-bold">
          Instaclone
        </Link>

        <div className="flex items-center gap-4">
          {profile && (
            <Link
              href={`/${profile.username}`}
              className="text-sm text-gray-600 hover:text-gray-900"
            >
              Profile
            </Link>
          )}
          <Link
            href="/create"
            className="rounded bg-blue-500 px-4 py-1.5 text-sm text-white"
          >
            New Post
          </Link>
          <form action={logout}>
            <button
              type="submit"
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              Logout
            </button>
          </form>
        </div>
      </div>
    </nav>
  )
}
