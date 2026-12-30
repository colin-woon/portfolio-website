import type { ComponentType } from 'react'
import Brain2FlowDiagram from './Brain2FlowDiagram'
import Brain2TimingsPanel from './Brain2TimingsPanel'
import Brain2GuardrailsGrid from './Brain2GuardrailsGrid'

const DIAGRAM_COMPONENTS: Record<string, ComponentType> = {
  'brain2-flow': Brain2FlowDiagram,
  'brain2-timings': Brain2TimingsPanel,
  'brain2-guardrails': Brain2GuardrailsGrid,
}

export function renderRegisteredDiagram(id: string) {
  const Component = DIAGRAM_COMPONENTS[id]
  if (!Component) return null
  return <Component />
}
