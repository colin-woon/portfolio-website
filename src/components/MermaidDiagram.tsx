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

  useEffect(() => {
    let cancelled = false

    async function renderChart() {
      try {
        mermaid.initialize({
          startOnLoad: false,
          theme: isDark ? 'dark' : 'default',
          securityLevel: 'loose',
          fontFamily: 'ui-sans-serif, system-ui, sans-serif',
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
      <div className="my-6 rounded-lg border border-error/40 bg-error/10 p-4 text-xs font-mono">
        <p className="font-bold mb-2">Diagram render error: {error}</p>
        <pre className="overflow-x-auto whitespace-pre-wrap">{chart}</pre>
      </div>
    )
  }

  return (
    <figure className="my-8 rounded-xl border border-base-content/15 bg-base-200/70 p-4 sm:p-6 overflow-x-auto">
      <div
        className="flex justify-center [&>svg]:max-w-full [&>svg]:h-auto"
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    </figure>
  )
}
