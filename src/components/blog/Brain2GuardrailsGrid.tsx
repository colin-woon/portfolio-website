export default function Brain2GuardrailsGrid() {
  return (
    <figure className="my-8 border-y border-[var(--p-border)] py-5">
      <div className="mb-4 font-mono text-xs font-semibold text-base-content">
        Three Production Guardrails — Concurrency, AuthZ &amp; Backup Recovery
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-5">
        {/* 1. Optimistic concurrency */}
        <div className="min-w-0 space-y-2.5">
          <div className="flex items-center justify-between gap-2 font-mono text-xs">
            <h4 className="font-semibold text-base-content">Stale if_version</h4>
            <span className="text-warning">Conflict</span>
          </div>
          <svg
            viewBox="0 0 240 110"
            role="img"
            aria-label="Stale edit version 3 is rejected when D1 is at version 4"
            className="block w-full h-auto rounded-lg border border-[var(--p-border)] bg-[var(--p-surface)] font-mono"
          >
            <line
              x1="82"
              y1="52"
              x2="152"
              y2="52"
              stroke="var(--color-warning)"
              strokeWidth="2"
            />
            <rect
              x="12"
              y="30"
              width="70"
              height="44"
              rx="6"
              fill="var(--color-base-200)"
              stroke="var(--p-border)"
            />
            <text x="47" y="49" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="var(--color-base-content)">
              Edit v3
            </text>
            <text x="47" y="64" textAnchor="middle" fontSize="10" fill="var(--p-ink-muted)">
              stale
            </text>

            <rect
              x="154"
              y="30"
              width="74"
              height="44"
              rx="6"
              fill="var(--color-base-200)"
              stroke="var(--color-warning)"
              strokeWidth="1.5"
            />
            <text x="191" y="49" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="var(--color-base-content)">
              D1 v4
            </text>
            <text x="191" y="64" textAnchor="middle" fontSize="10" fill="var(--color-warning)">
              rejects
            </text>

            <text x="118" y="43" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--color-warning)">
              ×
            </text>
            <text x="120" y="95" textAnchor="middle" fontSize="10" fill="var(--p-ink-muted)">
              returns v4 to merge
            </text>
          </svg>
          <p className="font-sans text-sm leading-6 text-base-content/85 text-pretty">
            Parallel edits cannot clobber each other; D1 returns the latest Markdown and version.
          </p>
        </div>

        {/* 2. Authorization */}
        <div className="min-w-0 space-y-2.5">
          <div className="flex items-center justify-between gap-2 font-mono text-xs">
            <h4 className="font-semibold text-base-content">Wrong GitHub user</h4>
            <span className="text-error">Blocked</span>
          </div>
          <svg
            viewBox="0 0 240 110"
            role="img"
            aria-label="Valid GitHub user other than colin-woon is blocked before reaching D1"
            className="block w-full h-auto rounded-lg border border-[var(--p-border)] bg-[var(--p-surface)] font-mono"
          >
            <line
              x1="82"
              y1="52"
              x2="152"
              y2="52"
              stroke="var(--color-error)"
              strokeWidth="2"
            />
            <rect
              x="12"
              y="30"
              width="70"
              height="44"
              rx="6"
              fill="var(--color-base-200)"
              stroke="var(--p-border)"
            />
            <text x="47" y="49" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="var(--color-base-content)">
              Other
            </text>
            <text x="47" y="64" textAnchor="middle" fontSize="10" fill="var(--p-ink-muted)">
              AuthN ok
            </text>

            <rect
              x="154"
              y="30"
              width="74"
              height="44"
              rx="6"
              fill="var(--color-base-200)"
              stroke="var(--p-border)"
              strokeDasharray="4 3"
            />
            <text x="191" y="49" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="var(--color-base-content)">
              D1
            </text>
            <text x="191" y="64" textAnchor="middle" fontSize="10" fill="var(--p-ink-muted)">
              unreached
            </text>

            <text x="118" y="43" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--color-error)">
              ×
            </text>
            <text x="120" y="95" textAnchor="middle" fontSize="10" fill="var(--color-error)">
              ALLOWED_LOGIN check
            </text>
          </svg>
          <p className="font-sans text-sm leading-6 text-base-content/85 text-pretty">
            OAuth proves identity; every tool handler enforces{' '}
            <code className="font-mono text-xs">login === &quot;colin-woon&quot;</code>.
          </p>
        </div>

        {/* 3. GitHub backup outage recovery */}
        <div className="min-w-0 space-y-2.5">
          <div className="flex items-center justify-between gap-2 font-mono text-xs">
            <h4 className="font-semibold text-base-content">GitHub API 500</h4>
            <span className="text-success">Heals</span>
          </div>
          <svg
            viewBox="0 0 240 110"
            role="img"
            aria-label="D1 write succeeds immediately and 15-minute cron retries failed GitHub mirror commits"
            className="block w-full h-auto rounded-lg border border-[var(--p-border)] bg-[var(--p-surface)] font-mono"
          >
            <line x1="82" y1="36" x2="152" y2="36" stroke="var(--p-ink-muted)" strokeWidth="1.5" />
            <line
              x1="82"
              y1="68"
              x2="152"
              y2="68"
              stroke="var(--color-success)"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
            <rect
              x="12"
              y="26"
              width="70"
              height="52"
              rx="6"
              fill="var(--color-base-200)"
              stroke="var(--p-border)"
            />
            <text x="47" y="48" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="var(--color-base-content)">
              Worker
            </text>
            <text x="47" y="64" textAnchor="middle" fontSize="10" fill="var(--p-ink-muted)">
              waitUntil
            </text>

            <rect
              x="154"
              y="20"
              width="74"
              height="30"
              rx="6"
              fill="var(--color-base-200)"
              stroke="var(--p-border)"
            />
            <text x="191" y="39" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--color-base-content)">
              D1 ok
            </text>

            <rect
              x="154"
              y="54"
              width="74"
              height="30"
              rx="6"
              fill="var(--color-base-200)"
              stroke="var(--color-success)"
              strokeWidth="1.5"
            />
            <text x="191" y="73" textAnchor="middle" fontSize="11" fontWeight="600" fill="var(--color-base-content)">
              Cron 15m
            </text>

            <text x="120" y="100" textAnchor="middle" fontSize="10" fill="var(--p-ink-muted)">
              sync_status → synced
            </text>
          </svg>
          <p className="font-sans text-sm leading-6 text-base-content/85 text-pretty">
            Writes succeed immediately in D1; the 15-minute Cron retries failed mirror commits.
          </p>
        </div>
      </div>
    </figure>
  )
}
