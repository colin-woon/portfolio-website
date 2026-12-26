import { useState, type ComponentPropsWithoutRef } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import type { BlogPostData } from '../lib/blog'
import MermaidDiagram from './MermaidDiagram'

type ReaderFont = 'sans' | 'serif' | 'mono'

interface BlogPostProps {
  post: BlogPostData
  isDark: boolean
  onBackToBlog: () => void
}

const FONT_CLASS: Record<ReaderFont, string> = {
  sans: 'font-sans',
  serif: 'font-serif',
  mono: 'font-mono',
}

export default function BlogPost({ post, isDark, onBackToBlog }: BlogPostProps) {
  const [readerFont, setReaderFont] = useState<ReaderFont>('sans')

  return (
    <article className={`w-full max-w-3xl mx-auto pt-8 pb-28 ${FONT_CLASS[readerFont]}`}>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-8 font-mono text-xs">
        <button
          type="button"
          onClick={onBackToBlog}
          className="opacity-75 hover:opacity-100 underline cursor-pointer"
        >
          ← All Posts
        </button>

        {/* Live font preview switcher so Colin can compare Sans / Serif / Mono */}
        <div className="flex items-center gap-1 bg-base-200/80 border border-base-content/15 rounded-full px-2 py-1">
          <span className="opacity-60 px-1.5">Font:</span>
          {(['sans', 'serif', 'mono'] as ReaderFont[]).map((font) => (
            <button
              key={font}
              type="button"
              onClick={() => setReaderFont(font)}
              className={`px-2 py-0.5 rounded-full capitalize cursor-pointer transition ${
                readerFont === font
                  ? 'bg-primary text-primary-content font-bold'
                  : 'opacity-70 hover:opacity-100'
              }`}
            >
              {font}
            </button>
          ))}
        </div>
      </div>

      <header className="mb-10 border-b border-base-content/15 pb-8">
        <h1 className="text-3xl sm:text-5xl font-bold leading-tight tracking-tight">
          {post.title}
        </h1>
        {post.subtitle && (
          <p className="mt-4 text-lg sm:text-xl opacity-80 leading-relaxed">
            {post.subtitle}
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm font-mono opacity-75">
          <div className="flex items-center gap-2">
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
              <span key={tag} className="badge badge-outline badge-sm font-mono opacity-80">
                {tag}
              </span>
            ))}
          </div>
        )}
      </header>

      {post.coverImage && (
        <figure className="mb-10">
          <img
            src={post.coverImage}
            alt={post.title}
            className="w-full rounded-xl shadow-md border border-base-content/10"
          />
        </figure>
      )}

      <div className="space-y-6 text-base sm:text-lg leading-8">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[rehypeHighlight]}
          components={{
            h2: ({ children }) => (
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight pt-6 pb-1 border-b border-base-content/10">
                {children}
              </h2>
            ),
            h3: ({ children }) => (
              <h3 className="text-xl sm:text-2xl font-bold pt-4">{children}</h3>
            ),
            p: ({ children }) => <p className="leading-8 opacity-95">{children}</p>,
            ul: ({ children }) => <ul className="list-disc pl-6 space-y-2">{children}</ul>,
            ol: ({ children }) => <ol className="list-decimal pl-6 space-y-2">{children}</ol>,
            li: ({ children }) => <li className="leading-7 opacity-95">{children}</li>,
            blockquote: ({ children }) => (
              <blockquote className="border-l-4 border-primary/70 bg-base-200/60 px-5 py-3 rounded-r-lg italic opacity-90">
                {children}
              </blockquote>
            ),
            a: ({ href, children }) => (
              <a
                href={href}
                target={href?.startsWith('http') ? '_blank' : undefined}
                rel={href?.startsWith('http') ? 'noopener noreferrer' : undefined}
                className="underline decoration-primary/60 underline-offset-4 hover:decoration-primary"
              >
                {children}
              </a>
            ),
            img: ({ src, alt }) => (
              <figure className="my-8">
                <img
                  src={src}
                  alt={alt ?? ''}
                  className="w-full rounded-xl shadow-md border border-base-content/10"
                />
                {alt && (
                  <figcaption className="mt-2 text-center text-xs sm:text-sm font-mono opacity-65">
                    {alt}
                  </figcaption>
                )}
              </figure>
            ),
            table: ({ children }) => (
              <div className="my-6 overflow-x-auto rounded-lg border border-base-content/15">
                <table className="table table-sm sm:table-md w-full font-sans">{children}</table>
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
                  <pre className="my-6 overflow-x-auto rounded-xl border border-base-content/15 bg-base-200/80 p-4 text-xs sm:text-sm font-mono leading-6">
                    <code className={className} {...props}>
                      {children}
                    </code>
                  </pre>
                )
              }

              return (
                <code
                  className="rounded bg-base-200 px-1.5 py-0.5 text-[0.85em] font-mono border border-base-content/10"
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
