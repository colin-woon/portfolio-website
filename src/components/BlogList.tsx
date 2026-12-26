import type { BlogPostData } from '../lib/blog'

interface BlogListProps {
  posts: BlogPostData[]
  onSelectPost: (slug: string) => void
  onGoHome: () => void
}

export default function BlogList({ posts, onSelectPost, onGoHome }: BlogListProps) {
  return (
    <div className="min-w-0 w-full max-w-[calc(100vw-3rem)] sm:max-w-3xl mx-auto pt-8 pb-24 font-mono overflow-x-hidden">
      <div className="mb-10">
        <button
          type="button"
          onClick={onGoHome}
          className="text-xs opacity-75 hover:opacity-100 underline mb-3 cursor-pointer"
        >
          ← Back to Portfolio
        </button>
        <h1 className="!text-2xl sm:!text-4xl font-bold tracking-tight break-words">
          Writing & Architecture Notes
        </h1>
        <p className="mt-2 text-xs sm:text-sm opacity-80 leading-relaxed break-words">
          Deep dives into systems I build, design trade-offs, and practical engineering workflows.
        </p>
      </div>

      <div className="flex flex-col divide-y divide-base-content/15">
        {posts.map((post) => (
          <article
            key={post.slug}
            onClick={() => onSelectPost(post.slug)}
            className="py-6 cursor-pointer group min-w-0"
          >
            <div className="flex flex-wrap items-center gap-2 text-xs opacity-70 mb-2">
              {post.date && <span>{post.date}</span>}
              {post.date && <span>·</span>}
              <span>{post.readingTime}</span>
            </div>
            <h2 className="text-lg sm:text-2xl font-bold leading-snug group-hover:underline break-words">
              {post.title}
            </h2>
            {post.subtitle && (
              <p className="mt-2 text-xs sm:text-sm opacity-80 leading-relaxed break-words">
                {post.subtitle}
              </p>
            )}
            {post.tags.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <span key={tag} className="badge badge-outline badge-sm opacity-80">
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  )
}
