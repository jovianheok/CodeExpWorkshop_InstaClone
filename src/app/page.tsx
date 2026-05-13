import { createClient } from '@/lib/supabase/server'
import { deletePost, toggleLike, addComment } from '@/app/actions/posts'
import PostCard from './post-card'

export default async function FeedPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: posts } = await supabase
    .from('posts')
    .select(
      '*, profiles(username, avatar_url), likes(user_id), comments(id, content, created_at, user_id, profiles(username))'
    )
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

  return (
    <div className="mx-auto max-w-lg space-y-6 p-8">
      <h1 className="text-2xl font-bold">Feed</h1>

      {enrichedPosts.length === 0 ? (
        <p className="text-gray-500 text-center py-12">
          No posts yet. Be the first to share!
        </p>
      ) : (
        enrichedPosts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            isOwner={user?.id === post.user_id}
            userId={user?.id}
            onDelete={deletePost.bind(null, post.id)}
            onLike={toggleLike.bind(null, post.id)}
            onComment={addComment}
          />
        ))
      )}
    </div>
  )
}
