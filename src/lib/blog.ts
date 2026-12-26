export interface BlogPostMeta {
  slug: string
  title: string
  subtitle: string
  date: string
  readingTime: string
  tags: string[]
  coverImage?: string
  repoUrl?: string
}

export interface BlogPostData extends BlogPostMeta {
  content: string
}

const rawModules = import.meta.glob('../content/blog/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

function parseFrontmatter(raw: string): { meta: Record<string, string | string[]>; content: string } {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(raw)
  if (!match) {
    return { meta: {}, content: raw }
  }

  const meta: Record<string, string | string[]> = {}
  for (const line of match[1].split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const sep = trimmed.indexOf(':')
    if (sep === -1) continue
    const key = trimmed.slice(0, sep).trim()
    const rawVal = trimmed.slice(sep + 1).trim()
    if (rawVal.startsWith('[') && rawVal.endsWith(']')) {
      meta[key] = rawVal
        .slice(1, -1)
        .split(',')
        .map((s) => s.trim().replace(/^["']|["']$/g, ''))
        .filter(Boolean)
    } else {
      meta[key] = rawVal.replace(/^["']|["']$/g, '')
    }
  }

  return { meta, content: match[2].trim() }
}

function estimateReadingTime(markdown: string): string {
  const words = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#*_>`-]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length
  const mins = Math.max(1, Math.ceil(words / 200))
  return `${mins} min read`
}

export function getAllPosts(): BlogPostData[] {
  const posts: BlogPostData[] = Object.entries(rawModules).map(([filePath, raw]) => {
    const slug = filePath.split('/').pop()?.replace(/\.md$/, '') ?? 'post'
    const { meta, content } = parseFrontmatter(raw)
    return {
      slug,
      title: String(meta.title ?? slug),
      subtitle: String(meta.subtitle ?? ''),
      date: String(meta.date ?? ''),
      readingTime: String(meta.readingTime ?? estimateReadingTime(content)),
      tags: Array.isArray(meta.tags) ? meta.tags : [],
      coverImage: meta.coverImage ? String(meta.coverImage) : undefined,
      repoUrl: meta.repoUrl ? String(meta.repoUrl) : undefined,
      content,
    }
  })

  return posts.sort((a, b) => b.date.localeCompare(a.date))
}

export function getPostBySlug(slug: string): BlogPostData | undefined {
  return getAllPosts().find((p) => p.slug === slug)
}
