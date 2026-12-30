import { useEffect, useState } from 'react'

interface FlowStep {
  label: string
  caption: string
  activeNodes: string[]
  activeEdges: string[]
}

const STEPS: FlowStep[] = [
  {
    label: '1/6',
    caption:
      'Client probes POST /mcp without a token; Worker rejects with 401 and triggers OAuth discovery.',
    activeNodes: ['client', 'worker'],
    activeEdges: ['req'],
  },
  {
    label: '2/6',
    caption:
      'Worker serves /authorize consent screen (104 ms); approval redirects browser toward GitHub.',
    activeNodes: ['client', 'worker'],
    activeEdges: ['consent'],
  },
  {
    label: '3/6',
    caption:
      'GitHub sees an active session, bounces back in 440 ms with a one-time code, and confirms colin-woon.',
    activeNodes: ['worker', 'ghauth'],
    activeEdges: ['verify'],
  },
  {
    label: '4/6',
    caption:
      'Worker encrypts session props with AES-GCM inside KV and returns Bearer tokens from /token.',
    activeNodes: ['client', 'worker', 'kv'],
    activeEdges: ['kv'],
  },
  {
    label: '5/6',
    caption:
      'Authenticated tool call passes ALLOWED_LOGIN, checks if_version, and queries D1 with FTS5 triggers.',
    activeNodes: ['client', 'worker', 'd1'],
    activeEdges: ['req', 'd1'],
  },
  {
    label: '6/6',
    caption:
      'Worker replies immediately, then ctx.waitUntil pushes a Conventional Commit to brain2-memory.',
    activeNodes: ['worker', 'd1', 'ghrepo'],
    activeEdges: ['mirror'],
  },
]

const ALL_NODES = ['client', 'ghauth', 'worker', 'kv', 'd1', 'ghrepo']
const ALL_EDGES = ['req', 'consent', 'verify', 'kv', 'd1', 'mirror']

export default function Brain2FlowDiagram() {
  const [stepIndex, setStepIndex] = useState<number>(STEPS.length - 1)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => {
      setStepIndex((prev) => {
        if (prev >= STEPS.length - 1) {
          setPlaying(false)
          return prev
        }
        return prev + 1
      })
    }, 2800)
    return () => window.clearInterval(timer)
  }, [playing])

  const isFullView = stepIndex === STEPS.length - 1 && !playing
  const current = STEPS[stepIndex]

  const isNodeLit = (id: string) =>
    isFullView ? ALL_NODES.includes(id) : current.activeNodes.includes(id)

  const isEdgeLit = (id: string) =>
    isFullView ? ALL_EDGES.includes(id) : current.activeEdges.includes(id)

  const isEdgeNow = (id: string) => !isFullView && current.activeEdges.includes(id)

  const go = (next: number) => {
    setPlaying(false)
    setStepIndex(Math.max(0, Math.min(STEPS.length - 1, next)))
  }

  const togglePlay = () => {
    if (playing) {
      setPlaying(false)
      return
    }
    if (stepIndex >= STEPS.length - 1) {
      setStepIndex(0)
    }
    setPlaying(true)
  }

  return (
    <figure className="my-8 border-y border-[var(--p-border)] py-5">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 font-mono text-xs">
        <span className="font-semibold text-base-content">
          Live Request Flow — 6-Step Walkthrough
        </span>
        <span className="tabular-nums text-[var(--p-ink-muted)]">
          Step {stepIndex + 1} / {STEPS.length}
        </span>
      </div>

      <div className="overflow-x-auto rounded-lg border border-[var(--p-border)] bg-[var(--p-surface)] p-3 sm:p-4">
        <svg
          viewBox="0 0 720 320"
          role="img"
          aria-label="Brain2 request lifecycle: AI client authenticates through the Cloudflare Worker and GitHub OAuth, stores AES-GCM session props in KV, reads and writes D1, and mirrors commits asynchronously to a private GitHub repository."
          className="block w-full min-w-[560px] h-auto font-mono"
        >
          <defs>
            <marker
              id="b2-arrow"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerUnits="userSpaceOnUse"
              markerWidth="8"
              markerHeight="8"
              orient="auto"
            >
              <path d="M0 1 L9 5 L0 9 Z" fill="context-stroke" />
            </marker>
          </defs>

          {/* Edges */}
          <g
            fill="none"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="transition-opacity duration-150"
          >
            {/* 1 & 5: Client -> Worker */}
            <g opacity={isEdgeLit('req') ? 1 : 0.22}>
              <path
                d="M156 148 H286"
                stroke={isEdgeNow('req') ? 'var(--color-primary)' : 'var(--p-ink-muted)'}
                strokeWidth={isEdgeNow('req') ? 2.25 : 1.5}
                markerEnd="url(#b2-arrow)"
              />
              <text
                x="221"
                y="138"
                textAnchor="middle"
                fontSize="11"
                fill={isEdgeNow('req') ? 'var(--color-base-content)' : 'var(--p-ink-muted)'}
              >
                POST /mcp
              </text>
            </g>

            {/* 2: Worker -> Client */}
            <g opacity={isEdgeLit('consent') ? 1 : 0.22}>
              <path
                d="M290 172 H160"
                stroke={isEdgeNow('consent') ? 'var(--color-primary)' : 'var(--p-ink-muted)'}
                strokeWidth={isEdgeNow('consent') ? 2.25 : 1.5}
                markerEnd="url(#b2-arrow)"
              />
              <text
                x="225"
                y="190"
                textAnchor="middle"
                fontSize="11"
                fill={isEdgeNow('consent') ? 'var(--color-base-content)' : 'var(--p-ink-muted)'}
              >
                401 + consent
              </text>
            </g>

            {/* 3: Worker -> GitHub Login */}
            <g opacity={isEdgeLit('verify') ? 1 : 0.22}>
              <path
                d="M360 128 V84"
                stroke={isEdgeNow('verify') ? 'var(--color-primary)' : 'var(--p-ink-muted)'}
                strokeWidth={isEdgeNow('verify') ? 2.25 : 1.5}
                markerEnd="url(#b2-arrow)"
              />
              <text
                x="370"
                y="110"
                textAnchor="start"
                fontSize="11"
                fill={isEdgeNow('verify') ? 'var(--color-base-content)' : 'var(--p-ink-muted)'}
              >
                verify user
              </text>
            </g>

            {/* 4: Worker -> KV */}
            <g opacity={isEdgeLit('kv') ? 1 : 0.22}>
              <path
                d="M360 192 V236"
                stroke={isEdgeNow('kv') ? 'var(--color-primary)' : 'var(--p-ink-muted)'}
                strokeWidth={isEdgeNow('kv') ? 2.25 : 1.5}
                markerEnd="url(#b2-arrow)"
              />
              <text
                x="370"
                y="218"
                textAnchor="start"
                fontSize="11"
                fill={isEdgeNow('kv') ? 'var(--color-base-content)' : 'var(--p-ink-muted)'}
              >
                AES-GCM save
              </text>
            </g>

            {/* 5: Worker -> D1 (top branch — non-overlapping label) */}
            <g opacity={isEdgeLit('d1') ? 1 : 0.22}>
              <path
                d="M430 148 H504 V48 H560"
                stroke={isEdgeNow('d1') ? 'var(--color-primary)' : 'var(--p-ink-muted)'}
                strokeWidth={isEdgeNow('d1') ? 2.25 : 1.5}
                markerEnd="url(#b2-arrow)"
              />
              <text
                x="498"
                y="136"
                textAnchor="middle"
                fontSize="11"
                fill={isEdgeNow('d1') ? 'var(--color-base-content)' : 'var(--p-ink-muted)'}
              >
                SQLite R/W
              </text>
            </g>

            {/* 6: Worker -> Private Repo (bottom dashed branch — non-overlapping label) */}
            <g opacity={isEdgeLit('mirror') ? 1 : 0.22}>
              <path
                d="M430 172 H504 V272 H560"
                stroke={isEdgeNow('mirror') ? 'var(--color-primary)' : 'var(--p-ink-muted)'}
                strokeWidth={isEdgeNow('mirror') ? 2.25 : 1.5}
                strokeDasharray="5 4"
                markerEnd="url(#b2-arrow)"
              />
              <text
                x="498"
                y="192"
                textAnchor="middle"
                fontSize="11"
                fill={isEdgeNow('mirror') ? 'var(--color-base-content)' : 'var(--p-ink-muted)'}
              >
                waitUntil PUT
              </text>
            </g>
          </g>

          {/* Nodes */}
          {[
            { id: 'client', x: 16, y: 128, title: 'AI Client', sub: 'Claude · ChatGPT' },
            { id: 'ghauth', x: 290, y: 16, title: 'GitHub Login', sub: 'OAuth 2.0' },
            {
              id: 'worker',
              x: 290,
              y: 128,
              title: 'Cloudflare Worker',
              sub: 'src/index.ts',
              primary: true,
            },
            { id: 'kv', x: 290, y: 240, title: 'Cloudflare KV', sub: 'AES-GCM tokens' },
            { id: 'd1', x: 564, y: 16, title: 'Cloudflare D1', sub: 'FTS5 · if_version' },
            { id: 'ghrepo', x: 564, y: 240, title: 'Private Repo', sub: 'brain2-memory' },
          ].map((node) => {
            const lit = isNodeLit(node.id)
            const strokeColor =
              node.primary || (!isFullView && lit)
                ? 'var(--color-primary)'
                : 'var(--p-border)'
            return (
              <g
                key={node.id}
                transform={`translate(${node.x} ${node.y})`}
                opacity={lit ? 1 : 0.28}
                className="transition-opacity duration-150"
              >
                <rect
                  width="140"
                  height="64"
                  rx="8"
                  fill="var(--color-base-200)"
                  stroke={strokeColor}
                  strokeWidth={node.primary ? 1.75 : 1.25}
                />
                <text
                  x="70"
                  y="27"
                  textAnchor="middle"
                  fontSize="12.5"
                  fontWeight="600"
                  fill="var(--color-base-content)"
                >
                  {node.title}
                </text>
                <text
                  x="70"
                  y="46"
                  textAnchor="middle"
                  fontSize="10.5"
                  fill="var(--p-ink-muted)"
                >
                  {node.sub}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      {/* Stepper controls */}
      <div className="mt-3 space-y-3">
        <p className="min-h-[2.75rem] font-sans text-sm leading-6 text-base-content/90 text-pretty">
          <span className="mr-2 font-mono text-xs font-semibold tabular-nums text-primary">
            {current.label}
          </span>
          {current.caption}
        </p>

        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          <button
            type="button"
            onClick={() => go(stepIndex - 1)}
            disabled={stepIndex === 0}
            className="rounded-md border border-[var(--p-border)] bg-[var(--p-surface)] px-2.5 py-1.5 text-base-content transition-colors duration-150 hover:border-primary disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Prev
          </button>
          <button
            type="button"
            onClick={togglePlay}
            className="rounded-md border border-[var(--p-border)] bg-[var(--p-surface)] px-2.5 py-1.5 text-base-content transition-colors duration-150 hover:border-primary cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {playing ? 'Pause' : 'Play'}
          </button>
          <input
            type="range"
            min={0}
            max={STEPS.length - 1}
            value={stepIndex}
            onChange={(e) => go(Number(e.target.value))}
            aria-label="Request walkthrough step"
            className="min-w-[120px] flex-1 accent-primary cursor-pointer"
          />
          <button
            type="button"
            onClick={() => go(stepIndex + 1)}
            disabled={stepIndex === STEPS.length - 1}
            className="rounded-md border border-[var(--p-border)] bg-[var(--p-surface)] px-2.5 py-1.5 text-base-content transition-colors duration-150 hover:border-primary disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Next
          </button>
        </div>
      </div>

      <figcaption className="mt-3 font-mono text-xs text-[var(--p-ink-muted)]">
        Captured from a live MCP Inspector session. Press Play or drag the slider to replay from step 1.
      </figcaption>
    </figure>
  )
}
