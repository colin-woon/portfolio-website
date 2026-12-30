import type { BlogPostData } from '../lib/blog'

interface BlogListProps {
  posts: BlogPostData[]
  onSelectPost: (slug: string) => void
  onGoHome: () => void
}

export default function BlogList({ posts, onSelectPost, onGoHome }: BlogListProps) {
  return (
    <div className="min-w-0 w-full max-w-3xl mx-auto pt-8 pb-24">
      <div className="mb-10">
        <button
          type="button"
          onClick={onGoHome}
          className="font-mono text-xs text-[var(--p-ink-muted)] hover:text-base-content underline underline-offset-4 mb-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded-sm"
        >
          ← Back to Portfolio
        </button>
        <h1 className="font-mono text-2xl sm:text-4xl font-bold text-balance break-words">
          Writing &amp; Architecture Notes
        </h1>
        <p className="mt-2 font-sans text-sm sm:text-base text-[var(--p-ink-muted)] leading-relaxed text-pretty break-words">
          Deep dives into systems I build, design trade-offs, and practical engineering workflows.
        </p>
      </div>

      {posts.length === 0 ? (
        <div className="rounded-xl border border-[var(--p-border)] bg-[var(--p-surface)]/95 p-6 font-mono text-sm">
          <p className="text-[var(--p-ink-muted)]">No posts published yet.</p>
          <button
            type="button"
            onClick={onGoHome}
            className="mt-3 underline underline-offset-4 text-base-content cursor-pointer"
          >
            Return to portfolio
          </button>
        </div>
      ) : (
        <div className="flex flex-col divide-y divide-[var(--p-border)] rounded-xl bg-[var(--p-surface)]/95 px-5 sm:px-8">
          {posts.map((post) => (
            <article key={post.slug} className="py-6 min-w-0">
              <a
                href={`#/blog/${post.slug}`}
                onClick={(e) => {
                  e.preventDefault()
                  onSelectPost(post.slug)
                }}
                className="group block rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
              >
                <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[var(--p-ink-muted)] tabular-nums mb-2">
                  {post.date && <time dateTime={post.date}>{post.date}</time>}
                  {post.date && <span aria-hidden="true">·</span>}
                  <span>{post.readingTime}</span>
                </div>
                <h2 className="font-mono text-lg sm:text-2xl font-bold leading-snug text-balance group-hover:underline underline-offset-4 break-words">
                  {post.title}
                </h2>
                {post.subtitle && (
                  <p className="mt-2 font-sans text-sm text-[var(--p-ink-muted)] leading-relaxed text-pretty break-words">
                    {post.subtitle}
                  </p>
                )}
                {post.tags.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2 font-mono">
                    {post.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-[var(--p-border)] px-2 py-0.5 text-[11px] text-[var(--p-ink-muted)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </a>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
