import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { prefersReducedMotion } from '../hooks/useReducedMotion'
import { shade } from '../lib/color'

const W = 600
const H = 420

/** Gera o contorno da tinta: faixa no topo com escorridos de comprimentos variados. */
function dripPath(seed: number) {
  let s = seed
  const rnd = () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
  const base = 96
  const drips: Array<{ x: number; w: number; len: number }> = []
  let x = 28
  while (x < W - 20) {
    const w = 14 + rnd() * 22
    drips.push({ x, w, len: 30 + rnd() * rnd() * 250 })
    x += w + 26 + rnd() * 46
  }
  let d = `M 0 0 L ${W} 0 L ${W} ${base + 6}`
  for (const dr of drips.slice().reverse()) {
    const r = dr.x + dr.w / 2
    const l = dr.x - dr.w / 2
    const f = dr.w * 0.7
    const y = base + (dr.x % 13) - 6
    d += ` L ${r + f} ${y}`
    d += ` Q ${r} ${y} ${r} ${y + f}`
    d += ` L ${r} ${y + dr.len}`
    d += ` C ${r} ${y + dr.len + dr.w * 0.8} ${l} ${y + dr.len + dr.w * 0.8} ${l} ${y + dr.len}`
    d += ` L ${l} ${y + f}`
    d += ` Q ${l} ${y} ${l - f} ${y}`
  }
  d += ` L 0 ${base + 4} Z`
  return d
}

interface Layer {
  id: number
  color: string
  seed: number
}

/** Parede de demonstração: a tinta da cor escolhida escorre sobre a anterior. */
export function DemoWall({ color, label }: { color: string; label: string }) {
  const uid = useId().replace(/[:]/g, '')
  const counter = useRef(1)
  const [layers, setLayers] = useState<Layer[]>([{ id: 0, color, seed: 7 }])
  const groupRefs = useRef(new Map<number, SVGGElement>())

  useEffect(() => {
    setLayers((prev) => {
      if (prev[prev.length - 1].color === color) return prev
      const id = counter.current++
      return [...prev.slice(-1), { id, color, seed: 11 + id * 17 }]
    })
  }, [color])

  const top = layers[layers.length - 1]
  const paths = useMemo(() => new Map(layers.map((l) => [l.id, dripPath(l.seed)])), [layers])

  useLayoutEffect(() => {
    const g = groupRefs.current.get(top.id)
    if (!g || top.id === 0) return
    if (prefersReducedMotion()) return
    const tl = gsap.timeline()
    tl.fromTo(g, { scaleY: 0.04, transformOrigin: '50% 0%' }, { scaleY: 1, duration: 1.7, ease: 'power3.out' })
    return () => {
      tl.kill()
    }
  }, [top.id])

  return (
    <figure className="relative overflow-hidden rounded-[1.25rem] border border-line bg-[#ecece6]">
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={`Parede de demonstração pintada com ${label}`}>
        <defs>
          <filter id={`gloss-${uid}`} x="-5%" y="-5%" width="110%" height="115%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="5" result="blur" />
            <feSpecularLighting in="blur" surfaceScale="6" specularConstant="1.1" specularExponent="45" lightingColor="#ffffff" result="spec">
              <feDistantLight azimuth="225" elevation="28" />
            </feSpecularLighting>
            <feComposite in="spec" in2="SourceAlpha" operator="in" result="specIn" />
            <feComposite in="SourceGraphic" in2="specIn" operator="arithmetic" k1="0" k2="1" k3="0.9" k4="0" result="lit" />
            <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#000" floodOpacity="0.18" />
          </filter>
          <linearGradient id={`wall-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#efefea" />
            <stop offset="1" stopColor="#e2e2dc" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill={`url(#wall-${uid})`} />
        {layers.map((l) => (
          <g
            key={l.id}
            ref={(el) => {
              if (el) groupRefs.current.set(l.id, el)
              else groupRefs.current.delete(l.id)
            }}
            filter={`url(#gloss-${uid})`}
          >
            <path d={paths.get(l.id)} fill={l.color} />
            <path d={paths.get(l.id)} fill="none" stroke={shade(l.color, -0.25)} strokeOpacity="0.25" strokeWidth="1" />
          </g>
        ))}
        {/* rodapé da parede */}
        <rect y={H - 18} width={W} height="18" fill="#d6d6cf" />
        <rect y={H - 18} width={W} height="1" fill="#000" opacity="0.08" />
      </svg>
      <div className="wall-grain pointer-events-none absolute inset-0" aria-hidden="true" />
      <figcaption className="absolute bottom-6 left-4 rounded-full bg-wall/95 px-3 py-1 text-xs text-ink-soft">
        Simulação. A cor real varia com a tela e a luz.
      </figcaption>
    </figure>
  )
}
