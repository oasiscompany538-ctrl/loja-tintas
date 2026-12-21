import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { prefersReducedMotion } from '../hooks/useReducedMotion'
import { shade } from '../lib/color'

const W = 600
const H = 400
const FLOOR = 18
/** faixas que o rolo pinta, da esquerda para a direita */
const BANDS = 3
const BW = W / BANDS

interface Layer {
  id: number
  color: string
}

/** borda de baixo da faixa: um pouco irregular, como a marca do rolo */
function bandEdge(i: number) {
  const x0 = i * BW - 2
  const x1 = (i + 1) * BW + 2
  const pts: string[] = []
  const n = 10
  for (let k = 0; k <= n; k++) {
    const x = x0 + ((x1 - x0) * k) / n
    const y = 6 * Math.sin(k * 1.7 + i * 2.3) + 3 * Math.sin(k * 4.1 + i)
    pts.push(`${x.toFixed(1)} ${y.toFixed(1)}`)
  }
  // retângulo que termina na borda irregular (y=0 é a frente da tinta)
  return `M ${x0} -${H + 40} L ${x1} -${H + 40} L ${pts.reverse().join(' L ')} Z`
}

/**
 * Parede de demonstração: um rolo de pintura passa a cor nova por cima da anterior,
 * em três faixas de cima para baixo.
 */
export function RollerWall({ color, label }: { color: string; label: string }) {
  const uid = useId().replace(/[:]/g, '')
  const counter = useRef(1)
  const [layers, setLayers] = useState<Layer[]>([{ id: 0, color }])
  const bandRefs = useRef(new Map<string, SVGPathElement>())
  const rollerRef = useRef<SVGGElement>(null)

  useEffect(() => {
    setLayers((prev) => {
      if (prev[prev.length - 1].color === color) return prev
      return [...prev.slice(-1), { id: counter.current++, color }]
    })
  }, [color])

  const top = layers[layers.length - 1]

  useLayoutEffect(() => {
    const roller = rollerRef.current
    if (!roller) return
    const bands = Array.from({ length: BANDS }, (_, i) => bandRefs.current.get(`${top.id}-${i}`)!)
    const bottom = H - FLOOR + 10
    if (top.id === 0 || prefersReducedMotion()) {
      bands.forEach((b) => gsap.set(b, { y: bottom }))
      gsap.set(roller, { opacity: 0 })
      return
    }
    const tl = gsap.timeline()
    bands.forEach((b) => gsap.set(b, { y: -10 }))
    bands.forEach((b, i) => {
      const cx = i * BW + BW / 2
      // o rolo entra pelo alto da faixa, desce pintando e sai
      tl.set(roller, { x: cx, y: -60, opacity: 1, rotation: 0, transformOrigin: '50% 100%' }, i === 0 ? 0 : '>-0.02')
      tl.to(roller, { y: 20, duration: 0.16, ease: 'power1.in' })
      tl.addLabel(`b${i}`)
      tl.to(b, { y: bottom, duration: 0.62, ease: 'power2.inOut' }, `b${i}`)
      tl.to(roller, { y: bottom + 6, duration: 0.62, ease: 'power2.inOut' }, `b${i}`)
      // leve balanço do cabo, como na mão
      tl.to(roller, { rotation: i % 2 ? -4 : 4, duration: 0.31, ease: 'sine.inOut', yoyo: true, repeat: 1 }, `b${i}`)
    })
    tl.to(roller, { y: H + 120, opacity: 0, duration: 0.35, ease: 'power2.in' })
    return () => {
      tl.kill()
    }
  }, [top.id])

  return (
    <figure className="relative overflow-hidden rounded-card border border-line bg-wall-soft">
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={`Parede de demonstração pintada com ${label}`}>
        <defs>
          <linearGradient id={`wall-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: 'var(--color-wall-light)' }} />
            <stop offset="1" style={{ stopColor: 'var(--color-wall-mid)' }} />
          </linearGradient>
          {/* luz da janela: clareia em cima à esquerda, escurece embaixo à direita */}
          <linearGradient id={`light-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.16" />
            <stop offset="0.55" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity="0.12" />
          </linearGradient>
          {/* textura de rolo: listras verticais bem leves */}
          <pattern id={`nap-${uid}`} width="7" height="40" patternUnits="userSpaceOnUse">
            <rect width="7" height="40" fill="#fff" opacity="0" />
            <rect x="1" width="1.2" height="40" fill="#fff" opacity="0.07" />
            <rect x="4.5" width="0.8" height="40" fill="#000" opacity="0.05" />
          </pattern>
          <linearGradient id={`roll-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.45" />
            <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity="0.3" />
          </linearGradient>
          {layers.map((l) => (
            <clipPath key={l.id} id={`clip-${uid}-${l.id}`}>
              {Array.from({ length: BANDS }, (_, i) => (
                <path
                  key={i}
                  ref={(el) => {
                    const k = `${l.id}-${i}`
                    if (el) bandRefs.current.set(k, el)
                    else bandRefs.current.delete(k)
                  }}
                  d={bandEdge(i)}
                />
              ))}
            </clipPath>
          ))}
        </defs>
        <rect width={W} height={H} fill={`url(#wall-${uid})`} />
        {layers.map((l) => (
          <g key={l.id} clipPath={`url(#clip-${uid}-${l.id})`}>
            <rect width={W} height={H} fill={l.color} />
            <rect width={W} height={H} fill={`url(#nap-${uid})`} />
          </g>
        ))}
        <rect width={W} height={H} fill={`url(#light-${uid})`} pointerEvents="none" />
        {/* rodapé da parede */}
        <rect y={H - FLOOR} width={W} height={FLOOR} style={{ fill: 'var(--color-floor)' }} />
        <rect y={H - FLOOR} width={W} height="1" fill="#000" opacity="0.08" />

        {/* rolo de pintura: (0,0) é o meio de baixo do rolo, onde toca a parede */}
        <g ref={rollerRef} opacity="0">
          <g>
            <path d="M 88 -26 L 104 -26 Q 112 -26 112 -34 L 112 -70 Q 112 -78 104 -80 L 30 -96 L 30 -150" fill="none" style={{ stroke: 'var(--color-steel)' }} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="22" y="-210" width="16" height="66" rx="8" style={{ fill: 'var(--color-ink)' }} />
            <rect x="-92" y="-44" width="184" height="40" rx="20" fill={top.color} />
            <rect x="-92" y="-44" width="184" height="40" rx="20" fill={`url(#nap-${uid})`} />
            <rect x="-92" y="-44" width="184" height="40" rx="20" fill={`url(#roll-${uid})`} />
            <rect x="-92" y="-44" width="184" height="40" rx="20" fill="none" stroke={shade(top.color, -0.3)} strokeOpacity="0.35" />
          </g>
        </g>
      </svg>
      <div className="wall-grain pointer-events-none absolute inset-0" aria-hidden="true" />
      <figcaption className="absolute bottom-6 left-4 rounded-chip bg-wall/95 px-3 py-1 text-xs text-ink-soft">
        Simulação. A cor real varia com a tela e a luz.
      </figcaption>
    </figure>
  )
}
