import { useEffect, useRef, useState } from 'react'

export interface LogoLoopItem {
  name: string
  src: string
}

interface LogoLoopProps {
  items: LogoLoopItem[]
  speed?: number
  pauseOnHover?: boolean
  draggable?: boolean
  ariaLabel?: string
}

/**
 * Adapted from React Bits LogoLoop-TS-TW (MIT, DavidHDev/react-bits)
 * Raw logos only (no text, borders, or pill shapes), draggable with inertia and seamless wrapping.
 */
export default function LogoLoop({
  items,
  speed = 0.65,
  pauseOnHover = true,
  draggable = true,
  ariaLabel = 'Technology logos',
}: LogoLoopProps) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const firstSetRef = useRef<HTMLDivElement>(null)

  const offsetRef = useRef(0)
  const velRef = useRef(0)
  const hoveredRef = useRef(false)
  const draggingRef = useRef(false)
  const lastXRef = useRef(0)

  const [isDragging, setIsDragging] = useState(false)

  useEffect(() => {
    const viewport = viewportRef.current
    const track = trackRef.current
    const firstSet = firstSetRef.current
    if (!viewport || !track || !firstSet || items.length === 0) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let rafId = 0
    let isVisible = true
    let cachedWidth = firstSet.getBoundingClientRect().width

    const ro = new ResizeObserver(() => {
      cachedWidth = firstSet.getBoundingClientRect().width
    })
    ro.observe(firstSet)

    const step = () => {
      if (!isVisible) {
        rafId = 0
        return
      }

      if (cachedWidth > 0) {
        if (!draggingRef.current) {
          if (Math.abs(velRef.current) > 0.08) {
            offsetRef.current += velRef.current
            velRef.current *= 0.93
          } else {
            velRef.current = 0
            if (!(pauseOnHover && hoveredRef.current) && !reducedMotion) {
              offsetRef.current -= speed
            }
          }
        }

        while (offsetRef.current <= -cachedWidth) offsetRef.current += cachedWidth
        while (offsetRef.current > 0) offsetRef.current -= cachedWidth

        track.style.transform = `translate3d(${offsetRef.current.toFixed(2)}px, 0, 0)`
      }

      rafId = requestAnimationFrame(step)
    }

    const startLoop = () => {
      if (!rafId) rafId = requestAnimationFrame(step)
    }

    const io = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting
      if (isVisible) {
        startLoop()
      } else if (rafId) {
        cancelAnimationFrame(rafId)
        rafId = 0
      }
    })
    io.observe(viewport)

    startLoop()
    return () => {
      io.disconnect()
      ro.disconnect()
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [items, speed, pauseOnHover])

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggable) return
    draggingRef.current = true
    setIsDragging(true)
    lastXRef.current = e.clientX
    velRef.current = 0
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return
    const dx = e.clientX - lastXRef.current
    lastXRef.current = e.clientX
    offsetRef.current += dx
    velRef.current = dx * 0.85
  }

  const endDrag = () => {
    if (!draggingRef.current) return
    draggingRef.current = false
    setIsDragging(false)
  }

  if (items.length === 0) return null

  const renderSet = (copyIndex: number) => (
    <div
      key={copyIndex}
      ref={copyIndex === 0 ? firstSetRef : undefined}
      aria-hidden={copyIndex > 0 ? true : undefined}
      className="flex items-center gap-7 sm:gap-9 pr-7 sm:pr-9 shrink-0"
    >
      {items.map((item) => (
        <img
          key={`${copyIndex}-${item.name}`}
          src={item.src}
          alt={copyIndex === 0 ? `${item.name} logo` : ''}
          title={item.name}
          draggable={false}
          className="size-9 sm:size-10 object-contain shrink-0 select-none transition-transform duration-200 hover:scale-110"
        />
      ))}
    </div>
  )

  return (
    <div
      ref={viewportRef}
      role="region"
      aria-label={ariaLabel}
      onPointerEnter={() => {
        hoveredRef.current = true
      }}
      onPointerLeave={() => {
        hoveredRef.current = false
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      className={`relative overflow-hidden py-2 select-none touch-pan-y logo-loop-fade ${
        draggable ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : ''
      }`}
    >
      <div ref={trackRef} className="flex items-center w-max">
        {renderSet(0)}
        {renderSet(1)}
        {renderSet(2)}
      </div>
    </div>
  )
}
