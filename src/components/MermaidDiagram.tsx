import { useEffect, useId, useState } from 'react'
import mermaid from 'mermaid'

interface MermaidDiagramProps {
  chart: string
  isDark: boolean
}

export default function MermaidDiagram({ chart, isDark }: MermaidDiagramProps) {
  const rawId = useId()
  const diagramId = `mermaid-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`
  const [svg, setSvg] = useState<string>('')
  const [error, setError] = useState<string | null>(null)
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function renderChart() {
      try {
        mermaid.initialize({
          startOnLoad: false,
          theme: isDark ? 'dark' : 'default',
          securityLevel: 'loose',
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
        })
        const { svg: rendered } = await mermaid.render(
          `${diagramId}-${isDark ? 'dark' : 'light'}`,
          chart.trim(),
        )
        if (!cancelled) {
          setSvg(rendered)
          setError(null)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to render diagram')
        }
      }
    }

    renderChart()
    return () => {
      cancelled = true
    }
  }, [chart, isDark, diagramId])

  if (error) {
    return (
      <div className="my-6 max-w-full rounded-lg border border-error/40 bg-error/10 p-4 text-xs font-mono overflow-x-auto">
        <p className="font-bold mb-2">Diagram render error: {error}</p>
        <pre className="overflow-x-auto whitespace-pre-wrap break-words">{chart}</pre>
      </div>
    )
  }

  return (
    <>
      <figure
        onClick={() => setExpanded(true)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            setExpanded(true)
          }
        }}
        title="Click to enlarge diagram"
        className="my-6 w-full max-w-full rounded-xl border border-base-content/15 bg-base-200/70 p-3 sm:p-5 cursor-zoom-in overflow-hidden transition hover:border-base-content/35"
      >
        <div
          className="w-full flex justify-center [&>svg]:w-full [&>svg]:max-w-full [&>svg]:h-auto"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
        <figcaption className="mt-2 text-center text-[11px] opacity-60">
          Tap diagram to expand
        </figcaption>
      </figure>

      {expanded && (
        <div
          onClick={() => setExpanded(false)}
          className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-6xl max-h-[90vh] overflow-auto rounded-xl border border-base-content/20 bg-base-100 p-4 sm:p-6 shadow-2xl"
          >
            <div className="flex justify-end mb-2">
              <button
                type="button"
                onClick={() => setExpanded(false)}
                className="btn btn-xs btn-ghost font-mono"
              >
                Close ✕
              </button>
            </div>
            <div
              className="min-w-[640px] flex justify-center [&>svg]:max-w-none [&>svg]:h-auto"
              dangerouslySetInnerHTML={{ __html: svg }}
            />
          </div>
        </div>
      )}
    </>
  )
}
