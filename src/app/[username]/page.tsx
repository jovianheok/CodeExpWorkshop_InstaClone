import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import PostCard from '../post-card'
import { deletePost, toggleLike, addComment } from '@/app/actions/posts'
import Link from 'next/link'

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ username: string }>
}) {
  const { username } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('username', username)
    .single()

  if (!profile) notFound()

  const { data: posts } = await supabase
    .from('posts')
    .select(
      '*, profiles(username, avatar_url), likes(user_id), comments(id, content, created_at, user_id, profiles(username))'
    )
    .eq('user_id', profile.id)
    .order('created_at', { ascending: false })
    .order('created_at', {
      referencedTable: 'comments',
      ascending: true,
    })

  const enrichedPosts = (posts ?? []).map((post) => ({
    ...post,
    likesCount: (post.likes as { user_id: string }[]).length,
    userLiked: (post.likes as { user_id: string }[]).some(
      (l) => l.user_id === user?.id
    ),
  }))

  const isOwnProfile = user?.id === profile.id

  return (
    <div className="mx-auto max-w-lg p-8">
      <div className="flex items-center gap-6 mb-8">
        <div className="h-20 w-20 rounded-full bg-gray-200 flex items-center justify-center text-2xl font-bold text-gray-500">
          {profile.username?.[0]?.toUpperCase() ?? '?'}
        </div>
        <div className="space-y-1">
          <h1 className="text-xl font-bold">{profile.username}</h1>
          {profile.full_name && (
            <p className="text-sm text-gray-600">{profile.full_name}</p>
          )}
          <p className="text-sm text-gray-400">
            {enrichedPosts.length} post{enrichedPosts.length !== 1 ? 's' : ''}
          </p>
          {isOwnProfile && (
            <Link
              href={`/${username}/edit`}
              className="inline-block text-sm text-blue-500 hover:underline"
            >
              Edit profile
            </Link>
          )}
        </div>
      </div>

      {enrichedPosts.length === 0 ? (
        <p className="text-gray-500 text-center py-12">No posts yet.</p>
      ) : (
        <div className="space-y-6">
          {enrichedPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              isOwner={user?.id === post.user_id}
              userId={user?.id}
              onDelete={deletePost.bind(null, post.id)}
              onLike={toggleLike.bind(null, post.id)}
              onComment={addComment}
            />
          ))}
        </div>
      )}
    </div>
  )
}
