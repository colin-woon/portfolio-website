interface BarMetric {
  label: string
  valueLabel: string
  ratio: number
  highlight?: boolean
}

const OAUTH_BARS: BarMetric[] = [
  { label: 'consent', valueLabel: '0.10 s', ratio: 0.1 / 1.85 },
  { label: 'gh bounce', valueLabel: '0.44 s', ratio: 0.44 / 1.85, highlight: true },
  { label: 'callback', valueLabel: '1.85 s', ratio: 1 },
  { label: 'token', valueLabel: '0.90 s', ratio: 0.9 / 1.85 },
]

const MCP_BARS: BarMetric[] = [
  { label: 'initialize', valueLabel: '89 ms', ratio: 89 / 404 },
  { label: 'tools/list', valueLabel: '49 ms', ratio: 49 / 404 },
  { label: 'list_memories', valueLabel: '404 ms', ratio: 1, highlight: true },
]

function MetricBarList({ items }: { items: BarMetric[] }) {
  return (
    <div className="mt-4 space-y-2.5 font-mono text-xs">
      {items.map((item) => (
        <div key={item.label} className="grid grid-cols-[5.5rem_1fr_3.75rem] items-center gap-2">
          <span className="truncate text-[var(--p-ink-muted)]">{item.label}</span>
          <div className="h-2.5 overflow-hidden rounded-sm bg-base-200">
            <div
              className={
                item.highlight
                  ? 'h-full rounded-sm bg-primary'
                  : 'h-full rounded-sm bg-base-content/30'
              }
              style={{ width: `${Math.max(6, Math.round(item.ratio * 100))}%` }}
            />
          </div>
          <span
            className={`text-right tabular-nums ${
              item.highlight ? 'font-semibold text-base-content' : 'text-[var(--p-ink-muted)]'
            }`}
          >
            {item.valueLabel}
          </span>
        </div>
      ))}
    </div>
  )
}

export default function Brain2TimingsPanel() {
  return (
    <figure className="my-8 border-y border-[var(--p-border)] py-5">
      <div className="mb-4 font-mono text-xs font-semibold text-base-content">
        Live Trace Latencies &amp; D1 Free-Tier Footprint
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-0 md:divide-x md:divide-[var(--p-border)]">
        {/* OAuth */}
        <div className="min-w-0 md:pr-5">
          <p className="font-mono text-xs text-[var(--p-ink-muted)]">Silent GitHub bounce</p>
          <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-base-content">
            440<span className="ml-1 text-sm font-normal text-[var(--p-ink-muted)]">ms</span>
          </p>
          <MetricBarList items={OAUTH_BARS} />
        </div>

        {/* MCP calls */}
        <div className="min-w-0 border-t border-[var(--p-border)] pt-5 md:border-t-0 md:px-5 md:pt-0">
          <p className="font-mono text-xs text-[var(--p-ink-muted)]">Authenticated MCP calls</p>
          <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-base-content">
            404<span className="ml-1 text-sm font-normal text-[var(--p-ink-muted)]">ms</span>
          </p>
          <MetricBarList items={MCP_BARS} />
        </div>

        {/* D1 footprint */}
        <div className="min-w-0 border-t border-[var(--p-border)] pt-5 md:border-t-0 md:pl-5 md:pt-0">
          <p className="font-mono text-xs text-[var(--p-ink-muted)]">D1 free tier used</p>
          <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-base-content">
            0.02<span className="ml-0.5 text-sm font-normal text-[var(--p-ink-muted)]">%</span>
          </p>

          <div className="mt-4 flex items-end gap-3">
            <svg
              viewBox="0 0 100 100"
              role="img"
              aria-label="30 Markdown files use 120 KB, under 1 percent of the 500 MB D1 free tier"
              className="size-24 shrink-0"
            >
              {Array.from({ length: 100 }).map((_, idx) => {
                const col = idx % 10
                const row = Math.floor(idx / 10)
                const filled = idx === 0
                return (
                  <rect
                    key={idx}
                    x={col * 10 + 1}
                    y={row * 10 + 1}
                    width={7.5}
                    height={7.5}
                    rx={1.5}
                    fill={filled ? 'var(--color-primary)' : 'transparent'}
                    stroke={filled ? 'var(--color-primary)' : 'var(--p-border)'}
                    strokeWidth={1}
                  />
                )
              })}
            </svg>
            <div className="font-mono text-xs leading-5 text-[var(--p-ink-muted)] tabular-nums">
              <p className="font-semibold text-base-content">~120 KB</p>
              <p>30 Markdown files</p>
              <p>99.98% free of 500 MB</p>
            </div>
          </div>
        </div>
      </div>

      <figcaption className="mt-4 font-mono text-xs text-[var(--p-ink-muted)]">
        OAuth runs once per session; subsequent MCP tool calls hit D1 directly.
      </figcaption>
    </figure>
  )
}
