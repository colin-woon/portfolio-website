import { useEffect, useRef, type CSSProperties } from 'react'

interface ProfileCardProps {
  avatarUrl: string
  name: string
  title: string
  linkedinUrl: string
  email?: string
  githubUrl: string
  tiltStrength?: number
  enableMobileTilt?: boolean
  className?: string
}

/**
 * Adapted from React Bits ProfileCard-TS-TW (MIT, DavidHDev/react-bits)
 * Tuned to Colin's luxury / caramellatte palette: glare=0, holo=0, 5° max tilt,
 * mobile gyroscope tilt enabled, and embedded brand-themed LinkedIn, Gmail & GitHub actions.
 */
export default function ProfileCard({
  avatarUrl,
  name,
  title,
  linkedinUrl,
  email,
  githubUrl,
  tiltStrength = 5,
  enableMobileTilt = true,
  className = '',
}: ProfileCardProps) {
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = rootRef.current
    if (!el) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) return

    const applyTilt = (rotX: number, rotY: number) => {
      const clampedX = Math.max(-tiltStrength, Math.min(tiltStrength, rotX))
      const clampedY = Math.max(-tiltStrength, Math.min(tiltStrength, rotY))
      const shiftX = -(clampedY / tiltStrength) * 4
      const shiftY = (clampedX / tiltStrength) * 4
      el.style.setProperty('--pc-rotate-x', `${clampedX.toFixed(2)}deg`)
      el.style.setProperty('--pc-rotate-y', `${clampedY.toFixed(2)}deg`)
      el.style.setProperty('--pc-shift-x', `${shiftX.toFixed(2)}px`)
      el.style.setProperty('--pc-shift-y', `${shiftY.toFixed(2)}px`)
    }

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      const r = el.getBoundingClientRect()
      const nx = (e.clientX - r.left) / r.width
      const ny = (e.clientY - r.top) / r.height
      applyTilt((0.5 - ny) * (tiltStrength * 2), (nx - 0.5) * (tiltStrength * 2))
    }

    const onPointerLeave = () => {
      applyTilt(0, 0)
    }

    el.addEventListener('pointermove', onPointerMove)
    el.addEventListener('pointerleave', onPointerLeave)

    const onDeviceOrientation = (e: DeviceOrientationEvent) => {
      if (e.beta == null || e.gamma == null) return
      const rotY = (e.gamma / 45) * tiltStrength
      const rotX = ((45 - e.beta) / 45) * tiltStrength
      applyTilt(rotX, rotY)
    }

    let orientationBound = false
    const bindOrientation = () => {
      if (orientationBound || !enableMobileTilt) return
      if ('DeviceOrientationEvent' in window) {
        window.addEventListener('deviceorientation', onDeviceOrientation)
        orientationBound = true
      }
    }

    const requestIOSPermissionIfNeeded = () => {
      if (!enableMobileTilt || orientationBound) return
      const DOE = window.DeviceOrientationEvent as unknown as {
        requestPermission?: () => Promise<'granted' | 'denied'>
      }
      if (typeof DOE?.requestPermission === 'function') {
        DOE.requestPermission()
          .then((res) => {
            if (res === 'granted') bindOrientation()
          })
          .catch(() => undefined)
      } else {
        bindOrientation()
      }
    }

    if (enableMobileTilt && 'DeviceOrientationEvent' in window) {
      const DOE = window.DeviceOrientationEvent as unknown as {
        requestPermission?: () => Promise<'granted' | 'denied'>
      }
      if (typeof DOE?.requestPermission === 'function') {
        el.addEventListener('click', requestIOSPermissionIfNeeded, { once: true })
      } else {
        bindOrientation()
      }
    }

    return () => {
      el.removeEventListener('pointermove', onPointerMove)
      el.removeEventListener('pointerleave', onPointerLeave)
      el.removeEventListener('click', requestIOSPermissionIfNeeded)
      if (orientationBound) {
        window.removeEventListener('deviceorientation', onDeviceOrientation)
      }
    }
  }, [tiltStrength, enableMobileTilt])

  const rootStyle = {
    '--pc-radius': '22px',
    '--pc-rotate-x': '0deg',
    '--pc-rotate-y': '0deg',
    '--pc-shift-x': '0px',
    '--pc-shift-y': '0px',
    perspective: '1000px',
  } as CSSProperties

  return (
    <div
      ref={rootRef}
      style={rootStyle}
      className={`w-full max-w-[340px] md:w-[270px] lg:w-[300px] mx-auto ${className}`.trim()}
    >
      <div
        className="relative rounded-[22px] p-2 overflow-hidden backdrop-blur-md transition-transform duration-200 ease-out"
        style={{
          background: 'var(--pc-frame)',
          border: '1px solid var(--pc-frame-edge)',
          boxShadow: 'var(--pc-frame-shadow), inset 0 1px 0 var(--pc-frame-highlight)',
          transform: 'rotateX(var(--pc-rotate-x)) rotateY(var(--pc-rotate-y))',
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Photo Tile (concentric inner corner + max-w-none prevents corner gap) */}
        <div
          className="relative w-full aspect-[4/4.4] rounded-[13px] overflow-hidden isolate [transform:translateZ(0)] bg-[#1A1613]"
          style={{ border: '1px solid var(--pc-tile-edge)' }}
        >
          <img
            src={avatarUrl}
            alt={`${name} presenting on stage`}
            draggable={false}
            className="absolute -inset-2.5 w-[calc(100%+20px)] h-[calc(100%+20px)] max-w-none max-h-none object-cover object-[center_18%] pointer-events-none select-none transition-transform duration-150 ease-out"
            style={{
              transform: 'translate3d(var(--pc-shift-x), var(--pc-shift-y), 0)',
            }}
          />

          {/* Bottom Scrim for crisp overlay legibility */}
          <span
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(to top, rgba(9, 8, 7, 0.90) 0%, rgba(9, 8, 7, 0.64) 26%, rgba(9, 8, 7, 0.18) 52%, rgba(9, 8, 7, 0) 70%)',
            }}
          />

          <div className="absolute left-3.5 right-3.5 bottom-3 z-10 pointer-events-none">
            <h2
              className="m-0 text-[1.05rem] font-bold leading-tight text-[#FFFAF0]"
              style={{ textShadow: '0 2px 8px rgba(0, 0, 0, 0.55)' }}
            >
              {name}
            </h2>
            <p
              className="mt-1 mb-0 text-[0.74rem] leading-snug font-medium text-[#F2BE6B]"
              style={{ textShadow: '0 1px 6px rgba(0, 0, 0, 0.65)' }}
            >
              {title}
            </p>
          </div>
        </div>

        {/* Footer: Brand-themed LinkedIn, Gmail & GitHub Buttons */}
        <div
          className={`grid ${email ? 'grid-cols-3' : 'grid-cols-2'} gap-1.5 mt-2 relative z-10`}
        >
          <a
            href={linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1 h-9 px-1.5 rounded-[11px] text-[11px] leading-none font-semibold text-white bg-[#0A66C2] hover:bg-[#0855A3] shadow-sm hover:-translate-y-px transition-[transform,background-color] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <svg width="13" height="13" fill="currentColor" viewBox="0 0 16 16" className="block shrink-0" aria-hidden="true">
              <path d="M0 1.146C0 .513.526 0 1.175 0h13.65C15.474 0 16 .513 16 1.146v13.708c0 .633-.526 1.146-1.175 1.146H1.175C.526 16 0 15.487 0 14.854zm4.943 12.248V6.169H2.542v7.225zm-1.2-8.212c.837 0 1.358-.554 1.358-1.248-.015-.709-.52-1.248-1.342-1.248S2.4 3.226 2.4 3.934c0 .694.521 1.248 1.327 1.248zm4.908 8.212V9.359c0-.216.016-.432.08-.586.173-.431.568-.878 1.232-.878.869 0 1.216.662 1.216 1.634v3.865h2.401V9.25c0-2.22-1.184-3.252-2.764-3.252-1.274 0-1.845.7-2.165 1.193v.025h-.016l.016-.025V6.169h-2.4c.03.678 0 7.225 0 7.225z" />
            </svg>
            <span className="inline-block leading-none translate-y-px">LinkedIn</span>
          </a>

          {email && (
            <a
              href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Email ${name} in Gmail`}
              className="inline-flex items-center justify-center gap-1 h-9 px-1.5 rounded-[11px] text-[11px] leading-none font-semibold text-[#1F1F1F] bg-white hover:bg-[#F3F4F6] border border-black/10 shadow-sm hover:-translate-y-px transition-[transform,background-color] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" className="block shrink-0" aria-hidden="true">
                <path fill="#4285F4" d="M2 18.5V7.9l4.5 3.4V20H3.5C2.67 20 2 19.33 2 18.5z" />
                <path fill="#34A853" d="M17.5 20v-8.7L22 7.9v10.6c0 .83-.67 1.5-1.5 1.5h-3z" />
                <path fill="#FBBC04" d="M17.5 6.8v4.5L22 7.9V6.1c0-1.48-1.69-2.33-2.88-1.44L17.5 6.8z" />
                <path fill="#EA4335" d="M6.5 11.3V6.8L12 10.9l5.5-4.1v4.5L12 15.4l-5.5-4.1z" />
                <path fill="#C5221F" d="M2 6.1v1.8l4.5 3.4V6.8L4.88 4.66C3.69 3.77 2 4.62 2 6.1z" />
              </svg>
              <span className="inline-block leading-none translate-y-px">Gmail</span>
            </a>
          )}

          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1 h-9 px-1.5 rounded-[11px] text-[11px] leading-none font-semibold text-white bg-[#24292F] hover:bg-[#32383F] shadow-sm hover:-translate-y-px transition-[transform,background-color] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <svg width="13" height="13" fill="currentColor" viewBox="0 0 16 16" className="block shrink-0" aria-hidden="true">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8" />
            </svg>
            <span className="inline-block leading-none translate-y-px">GitHub</span>
          </a>
        </div>
      </div>
    </div>
  )
}
