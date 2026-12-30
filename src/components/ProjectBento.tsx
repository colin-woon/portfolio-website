import { useRef } from 'react'
import type { ProjectItem } from '../types/profile'

interface ProjectBentoProps {
  projects: ProjectItem[]
  fallbackUrl: string
  blogSlugByProject?: Record<string, string>
  onNavigateHash: (hash: string) => void
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function formatProjectDate(start?: string, end?: string): string {
  const raw = end || start
  if (!raw) return ''
  const match = /^(\d{4})-(\d{2})$/.exec(raw.trim())
  if (match) {
    const monthIndex = Number(match[2]) - 1
    return `${MONTHS[monthIndex] ?? match[2]} ${match[1]}`
  }
  return raw
}

function getBentoSpanClasses(index: number, total: number): string {
  if (total === 4) {
    if (index === 0) return 'sm:col-span-12 lg:col-span-7'
    if (index === 1) return 'sm:col-span-6 lg:col-span-5'
    if (index === 2) return 'sm:col-span-6 lg:col-span-5'
    if (index === 3) return 'sm:col-span-12 lg:col-span-7'
  }
  return index === 0 ? 'sm:col-span-12 lg:col-span-7' : 'sm:col-span-6 lg:col-span-5'
}

/**
 * Adapted from React Bits MagicBento-TS-TW (MIT, DavidHDev/react-bits)
 * 12-column interlocking bento grid with shared proximity spotlight, gold edge light,
 * click wave ripple, oval stack pills, and dot-separated metadata.
 */
export default function ProjectBento({
  projects,
  fallbackUrl,
  blogSlugByProject = {},
  onNavigateHash,
}: ProjectBentoProps) {
  const gridRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<(HTMLElement | null)[]>([])

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    cardRefs.current.forEach((card) => {
      if (!card) return
      const r = card.getBoundingClientRect()
      const x = e.clientX - r.left
      const y = e.clientY - r.top
      const distX = Math.max(0, Math.max(r.left - e.clientX, e.clientX - r.right))
      const distY = Math.max(0, Math.max(r.top - e.clientY, e.clientY - r.bottom))
      const dist = Math.hypot(distX, distY)
      const op = dist < 160 ? 1 - dist / 160 : 0
      card.style.setProperty('--mx', `${x}px`)
      card.style.setProperty('--my', `${y}px`)
      card.style.setProperty('--spot-op', op.toFixed(2))
    })
  }

  const handlePointerLeave = () => {
    cardRefs.current.forEach((card) => {
      if (!card) return
      card.style.setProperty('--spot-op', '0')
    })
  }

  const triggerClickRipple = (e: React.MouseEvent<HTMLElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const card = e.currentTarget
    const r = card.getBoundingClientRect()
    const size = Math.max(r.width, r.height) * 1.75
    const wave = document.createElement('span')
    wave.className = 'rb-ripple'
    wave.style.width = `${size}px`
    wave.style.height = `${size}px`
    wave.style.left = `${e.clientX - r.left}px`
    wave.style.top = `${e.clientY - r.top}px`
    card.appendChild(wave)
    wave.addEventListener('animationend', () => wave.remove())
  }

  return (
    <div
      ref={gridRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="grid grid-cols-1 sm:grid-cols-12 gap-4"
    >
      {projects.map((project, index) => {
        const isFeatured = index === 0
        const dateLabel = formatProjectDate(project.start_date, project.end_date)
        const blogHash =
          project.blog_url ||
          (blogSlugByProject[project.name] ? `#/blog/${blogSlugByProject[project.name]}` : '')
        const repoUrl = project.repo_url || project.url || fallbackUrl

        const metaParts: { text: string; highlight?: boolean }[] = []
        if (isFeatured) {
          metaParts.push({ text: 'Featured', highlight: true })
          if (project.category) metaParts.push({ text: project.category })
          if (dateLabel) metaParts.push({ text: dateLabel })
        } else if (project.award) {
          const [issuerOrEvent, placement] = project.award.split(' — ')
          if (placement) {
            metaParts.push({ text: placement, highlight: true })
            metaParts.push({ text: issuerOrEvent })
          } else {
            metaParts.push({ text: project.award, highlight: true })
          }
        } else if (project.role) {
          metaParts.push({ text: project.role })
          if (dateLabel) metaParts.push({ text: dateLabel })
        } else {
          if (project.category) metaParts.push({ text: project.category })
          if (dateLabel) metaParts.push({ text: dateLabel })
        }

        const stackChips = (project.stack ?? []).slice(0, 5)

        return (
          <article
            key={project.name}
            ref={(el) => {
              cardRefs.current[index] = el
            }}
            onClick={triggerClickRipple}
            className={`rb-bento-card p-6 flex flex-col justify-between gap-5 ${getBentoSpanClasses(
              index,
              projects.length
            )}`}
          >
            <div>
              {metaParts.length > 0 && (
                <div
                  className="flex flex-wrap items-center gap-2 text-xs tabular-nums mb-2.5"
                  style={{ color: 'var(--p-ink-muted)' }}
                >
                  {metaParts.map((part, i) => (
                    <span key={`${part.text}-${i}`} className="inline-flex items-center gap-2">
                      {i > 0 && <span aria-hidden="true">·</span>}
                      <span
                        className={part.highlight ? 'font-semibold text-base-content' : undefined}
                      >
                        {part.text}
                      </span>
                    </span>
                  ))}
                </div>
              )}

              <h3 className="text-lg sm:text-xl font-bold m-0 leading-snug text-balance text-base-content">
                {project.name}
              </h3>

              <p className="mt-3 text-xs sm:text-sm leading-relaxed text-pretty text-base-content/90 text-left">
                {project.description.trim()}
              </p>
            </div>

            <div className="flex flex-col gap-4">
              {stackChips.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {stackChips.map((tech) => (
                    <span
                      key={tech}
                      className="px-2.5 py-0.5 rounded-full text-xs text-base-content"
                      style={{
                        background: 'var(--p-pill-bg)',
                        border: '1px solid var(--p-pill-border)',
                      }}
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-5 text-xs sm:text-sm font-semibold">
                {blogHash && (
                  <a
                    href={blogHash}
                    onClick={(e) => {
                      e.stopPropagation()
                      if (blogHash.startsWith('#/')) {
                        e.preventDefault()
                        onNavigateHash(blogHash)
                      }
                    }}
                    className="underline underline-offset-4 hover:opacity-80 text-base-content rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    Read post
                  </a>
                )}
                <a
                  href={repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="hover:opacity-80 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  style={{ color: 'var(--p-ink-muted)' }}
                >
                  GitHub ↗
                </a>
              </div>
            </div>
          </article>
        )
      })}
    </div>
  )
}
