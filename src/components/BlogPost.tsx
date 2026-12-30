import type { ComponentPropsWithoutRef } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import type { BlogPostData } from '../lib/blog'
import MermaidDiagram from './MermaidDiagram'
import { renderRegisteredDiagram } from './blog/DiagramRegistry'

interface BlogPostProps {
  post: BlogPostData
  authorName: string
  isDark: boolean
  onBackToBlog: () => void
}

function parseDiagramId(codeText: string): string {
  for (const line of codeText.split('\n')) {
    const sep = line.indexOf(':')
    if (sep !== -1 && line.slice(0, sep).trim() === 'id') {
      return line.slice(sep + 1).trim()
    }
  }
  return codeText.trim()
}

export default function BlogPost({ post, authorName, isDark, onBackToBlog }: BlogPostProps) {
  return (
    <article className="min-w-0 w-full max-w-3xl mx-auto pt-6 pb-28">
      <div className="mb-6 font-mono text-xs">
        <button
          type="button"
          onClick={onBackToBlog}
          className="text-[var(--p-ink-muted)] hover:text-base-content underline underline-offset-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded-sm"
        >
          ← All Posts
        </button>
      </div>

      <div className="rounded-xl bg-[var(--p-surface)]/95 px-5 py-7 sm:px-9 sm:py-10">
        <header className="mb-8 border-b border-[var(--p-border)] pb-6">
          <h1 className="font-mono text-2xl sm:text-4xl font-bold leading-tight text-balance break-words">
            {post.title}
          </h1>
          {post.subtitle && (
            <p className="mt-3 font-sans text-sm sm:text-base text-[var(--p-ink-muted)] leading-relaxed text-pretty break-words">
              {post.subtitle}
            </p>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[var(--p-ink-muted)] tabular-nums">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-base-content">{authorName}</span>
              {post.date && (
                <>
                  <span aria-hidden="true">·</span>
                  <time dateTime={post.date}>{post.date}</time>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>{post.readingTime}</span>
            </div>
            {post.repoUrl && (
              <a
                href={post.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 hover:text-base-content focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded-sm"
              >
                View GitHub Repo ↗
              </a>
            )}
          </div>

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
        </header>

        {post.coverImage && (
          <figure className="mb-8">
            <img
              src={post.coverImage}
              alt={post.title}
              className="w-full max-w-full rounded-lg border border-[var(--p-border)]"
            />
          </figure>
        )}

        <div className="space-y-5 font-sans text-[15px] sm:text-base leading-7 sm:leading-8 break-words">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeHighlight]}
            components={{
              h2: ({ children }) => (
                <h2 className="font-mono text-lg sm:text-2xl font-bold pt-6 pb-1.5 border-b border-[var(--p-border)] text-balance break-words">
                  {children}
                </h2>
              ),
              h3: ({ children }) => (
                <h3 className="font-mono text-base sm:text-lg font-bold pt-4 text-balance break-words">
                  {children}
                </h3>
              ),
              p: ({ children }) => (
                <p className="leading-7 sm:leading-8 text-base-content/90 text-pretty break-words">
                  {children}
                </p>
              ),
              ul: ({ children }) => <ul className="list-disc pl-5 space-y-2">{children}</ul>,
              ol: ({ children }) => <ol className="list-decimal pl-5 space-y-2">{children}</ol>,
              li: ({ children }) => (
                <li className="leading-7 text-base-content/90 text-pretty break-words">
                  {children}
                </li>
              ),
              blockquote: ({ children }) => (
                <blockquote className="border-l-2 border-primary/70 pl-4 py-1 italic text-base-content/85 break-words">
                  {children}
                </blockquote>
              ),
              a: ({ href, children }) => (
                <a
                  href={href}
                  target={href?.startsWith('http') ? '_blank' : undefined}
                  rel={href?.startsWith('http') ? 'noopener noreferrer' : undefined}
                  className="underline decoration-primary/60 underline-offset-4 hover:decoration-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded-sm break-words"
                >
                  {children}
                </a>
              ),
              img: ({ src, alt }) => (
                <figure className="my-6">
                  <img
                    src={src}
                    alt={alt ?? ''}
                    loading="lazy"
                    className="w-full max-w-full rounded-lg border border-[var(--p-border)]"
                  />
                  {alt && (
                    <figcaption className="mt-2 text-center font-mono text-xs text-[var(--p-ink-muted)]">
                      {alt}
                    </figcaption>
                  )}
                </figure>
              ),
              table: ({ children }) => (
                <div className="my-6 w-full max-w-full overflow-x-auto border-y border-[var(--p-border)] font-mono">
                  <table className="table table-xs sm:table-sm w-full tabular-nums [&_td:first-child]:whitespace-nowrap">
                    {children}
                  </table>
                </div>
              ),
              thead: ({ children }) => <thead className="bg-base-200/70">{children}</thead>,
              pre: ({ children }) => <>{children}</>,
              code: ({ className, children, ...props }: ComponentPropsWithoutRef<'code'>) => {
                const match = /language-(\w+)/.exec(className || '')
                const codeText = String(children).replace(/\n$/, '')
                const isBlock = Boolean(match) || codeText.includes('\n')

                if (match?.[1] === 'mermaid') {
                  return <MermaidDiagram chart={codeText} isDark={isDark} />
                }

                if (match?.[1] === 'diagram' || match?.[1] === 'explainer') {
                  const id = parseDiagramId(codeText)
                  const rendered = renderRegisteredDiagram(id)
                  if (rendered) return rendered
                }

                if (isBlock) {
                  return (
                    <pre className="my-5 w-full max-w-full overflow-x-auto rounded-lg border border-[var(--p-border)] bg-base-200/80 p-3.5 sm:p-4 font-mono text-xs leading-6">
                      <code className={className} {...props}>
                        {children}
                      </code>
                    </pre>
                  )
                }

                return (
                  <code
                    className="rounded bg-base-200 px-1.5 py-0.5 font-mono text-[0.86em] border border-[var(--p-border)] break-words"
                    {...props}
                  >
                    {children}
                  </code>
                )
              },
            }}
          >
            {post.content}
          </ReactMarkdown>
        </div>
      </div>
    </article>
  )
}
