'use client'

import { useActionState, useOptimistic, startTransition } from 'react'
import Link from 'next/link'

type Profile = { username: string | null; avatar_url: string | null }

type Comment = {
  id: string
  content: string
  created_at: string
  user_id: string
  profiles: Profile | null
}

type Post = {
  id: string
  image_url: string
  caption: string | null
  created_at: string
  user_id: string
  profiles: Profile | null
  likes: { user_id: string }[]
  likesCount: number
  userLiked: boolean
  comments: Comment[]
}

export default function PostCard({
  post,
  isOwner,
  userId,
  onDelete,
  onLike,
  onComment,
}: {
  post: Post
  isOwner: boolean
  userId?: string
  onDelete: () => Promise<{ error?: string } | undefined>
  onLike: () => Promise<{ error?: string } | undefined>
  onComment: (
    _prev: { error?: string } | undefined,
    formData: FormData
  ) => Promise<{ error?: string } | undefined>
}) {
  const [optimisticLikes, addOptimisticLike] = useOptimistic(
    { count: post.likesCount, liked: post.userLiked },
    (state) => ({
      count: state.liked ? state.count - 1 : state.count + 1,
      liked: !state.liked,
    })
  )

  const [commentState, commentAction, commentPending] = useActionState(
    onComment,
    undefined
  )

  const handleLike = async () => {
    startTransition(() => addOptimisticLike(null))
    await onLike()
  }

  return (
    <div className="rounded-lg border bg-white">
      <div className="flex items-center justify-between p-3">
        <Link
          href={`/${post.profiles?.username ?? ''}`}
          className="font-semibold text-sm hover:underline"
        >
          {post.profiles?.username ?? 'anonymous'}
        </Link>
        {isOwner && (
          <button
            onClick={onDelete}
            className="text-sm text-red-500 hover:text-red-700"
          >
            Delete
          </button>
        )}
      </div>

      <img
        src={post.image_url}
        alt={post.caption ?? 'Post image'}
        className="w-full object-cover max-h-96"
      />

      <div className="p-3 space-y-2">
        <button onClick={handleLike} className="text-lg">
          {optimisticLikes.liked ? '❤️' : '🤍'}{' '}
          <span className="text-sm font-semibold">
            {optimisticLikes.count} likes
          </span>
        </button>

        {post.caption && (
          <div>
            <span className="font-semibold text-sm">
              {post.profiles?.username ?? 'anonymous'}{' '}
            </span>
            <span className="text-sm">{post.caption}</span>
          </div>
        )}

        {post.comments.length > 0 && (
          <div className="space-y-1 pt-1">
            {post.comments.map((comment) => (
              <p key={comment.id} className="text-sm">
                <span className="font-semibold">
                  {comment.profiles?.username ?? 'anonymous'}{' '}
                </span>
                {comment.content}
              </p>
            ))}
          </div>
        )}

        {userId && (
          <form
            action={commentAction}
            className="flex gap-2 border-t pt-2 mt-2"
          >
            <input type="hidden" name="post_id" value={post.id} />
            <input
              name="content"
              type="text"
              placeholder="Add a comment..."
              required
              className="flex-1 text-sm outline-none"
            />
            <button
              type="submit"
              disabled={commentPending}
              className="text-sm text-blue-500 font-semibold disabled:opacity-50"
            >
              Post
            </button>
            {commentState?.error && (
              <p className="text-xs text-red-500">{commentState.error}</p>
            )}
          </form>
        )}

        <p className="text-xs text-gray-400 pt-1">
          {new Date(post.created_at).toLocaleDateString()}
        </p>
      </div>
    </div>
  )
}
