import type { ComponentPropsWithoutRef } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import type { BlogPostData } from '../lib/blog'
import MermaidDiagram from './MermaidDiagram'

interface BlogPostProps {
  post: BlogPostData
  isDark: boolean
  onBackToBlog: () => void
}

export default function BlogPost({ post, isDark, onBackToBlog }: BlogPostProps) {
  return (
    <article className="min-w-0 w-full max-w-full sm:max-w-3xl mx-auto pt-8 pb-28 font-mono overflow-x-hidden">
      <div className="mb-6 text-xs">
        <button
          type="button"
          onClick={onBackToBlog}
          className="opacity-75 hover:opacity-100 underline cursor-pointer"
        >
          ← All Posts
        </button>
      </div>

      <header className="mb-8 border-b border-base-content/15 pb-6">
        <h1 className="!text-2xl sm:!text-4xl font-bold leading-tight tracking-tight break-words">
          {post.title}
        </h1>
        {post.subtitle && (
          <p className="mt-3 text-sm sm:text-base opacity-80 leading-relaxed break-words">
            {post.subtitle}
          </p>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-xs opacity-75">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold">Colin Woon</span>
            {post.date && (
              <>
                <span>·</span>
                <span>{post.date}</span>
              </>
            )}
            <span>·</span>
            <span>{post.readingTime}</span>
          </div>
          {post.repoUrl && (
            <a
              href={post.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:opacity-100"
            >
              View GitHub Repo ↗
            </a>
          )}
        </div>

        {post.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <span key={tag} className="badge badge-outline badge-sm opacity-80">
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
            className="w-full max-w-full rounded-xl shadow-md border border-base-content/10"
          />
        </figure>
      )}

      <div className="space-y-5 text-xs sm:text-sm leading-7 break-words">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[rehypeHighlight]}
          components={{
            h2: ({ children }) => (
              <h2 className="text-lg sm:text-2xl font-bold tracking-tight pt-5 pb-1 border-b border-base-content/10 break-words">
                {children}
              </h2>
            ),
            h3: ({ children }) => (
              <h3 className="text-base sm:text-xl font-bold pt-3 break-words">{children}</h3>
            ),
            p: ({ children }) => <p className="leading-7 opacity-95 break-words">{children}</p>,
            ul: ({ children }) => <ul className="list-disc pl-5 space-y-2">{children}</ul>,
            ol: ({ children }) => <ol className="list-decimal pl-5 space-y-2">{children}</ol>,
            li: ({ children }) => <li className="leading-6 opacity-95 break-words">{children}</li>,
            blockquote: ({ children }) => (
              <blockquote className="border-l-4 border-primary/70 bg-base-200/60 px-4 py-3 rounded-r-lg italic opacity-90 break-words">
                {children}
              </blockquote>
            ),
            a: ({ href, children }) => (
              <a
                href={href}
                target={href?.startsWith('http') ? '_blank' : undefined}
                rel={href?.startsWith('http') ? 'noopener noreferrer' : undefined}
                className="underline decoration-primary/60 underline-offset-4 hover:decoration-primary break-all sm:break-words"
              >
                {children}
              </a>
            ),
            img: ({ src, alt }) => (
              <figure className="my-6">
                <img
                  src={src}
                  alt={alt ?? ''}
                  className="w-full max-w-full rounded-xl shadow-md border border-base-content/10"
                />
                {alt && (
                  <figcaption className="mt-2 text-center text-[11px] sm:text-xs opacity-65">
                    {alt}
                  </figcaption>
                )}
              </figure>
            ),
            table: ({ children }) => (
              <div className="my-5 w-full max-w-full overflow-x-auto rounded-lg border border-base-content/15">
                <table className="table table-xs sm:table-sm w-full [&_td:first-child]:whitespace-nowrap">{children}</table>
              </div>
            ),
            thead: ({ children }) => <thead className="bg-base-200/80">{children}</thead>,
            pre: ({ children }) => <>{children}</>,
            code: ({ className, children, ...props }: ComponentPropsWithoutRef<'code'>) => {
              const match = /language-(\w+)/.exec(className || '')
              const codeText = String(children).replace(/\n$/, '')
              const isBlock = Boolean(match) || codeText.includes('\n')

              if (match?.[1] === 'mermaid') {
                return <MermaidDiagram chart={codeText} isDark={isDark} />
              }

              if (isBlock) {
                return (
                  <pre className="my-5 w-full max-w-full overflow-x-auto rounded-xl border border-base-content/15 bg-base-200/80 p-3 sm:p-4 text-[11px] sm:text-xs leading-6">
                    <code className={className} {...props}>
                      {children}
                    </code>
                  </pre>
                )
              }

              return (
                <code
                  className="rounded bg-base-200 px-1 py-0.5 text-[0.9em] border border-base-content/10 break-all sm:break-words"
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
    </article>
  )
}
