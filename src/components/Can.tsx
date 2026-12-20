import { useId } from 'react'
import { shade } from '../lib/color'

interface CanProps {
  color: string
  label?: string
  /** bucket = lata larga de 18 L; can = galão */
  shape?: 'bucket' | 'can'
  className?: string
  title?: string
}

/** Lata sem marca, desenhada em SVG, com a tinta da cor escolhida escorrendo pela borda. */
export function Can({ color, label, shape = 'bucket', className, title }: CanProps) {
  const uid = useId().replace(/[:]/g, '')
  const wide = shape === 'bucket'
  // dimensões no viewBox 200 × 230
  const x0 = wide ? 22 : 38
  const x1 = wide ? 178 : 162
  const top = wide ? 40 : 46
  const bottom = 214
  const w = x1 - x0
  const dark = shade(color, -0.28)
  const light = shade(color, 0.35)
  const lines = label ? splitLabel(label) : []

  // escorridos na frente da lata
  const cx = (x0 + x1) / 2
  const drip = `
    M ${cx - w * 0.36} ${top + 4}
    L ${cx + w * 0.3} ${top + 4}
    C ${cx + w * 0.3} ${top + 16}, ${cx + w * 0.26} ${top + 20}, ${cx + w * 0.255} ${top + 34}
    C ${cx + w * 0.25} ${top + 44}, ${cx + w * 0.18} ${top + 44}, ${cx + w * 0.178} ${top + 34}
    C ${cx + w * 0.17} ${top + 22}, ${cx + w * 0.12} ${top + 20}, ${cx + w * 0.1} ${top + 30}
    L ${cx + w * 0.1} ${top + 74}
    C ${cx + w * 0.1} ${top + 86}, ${cx + w * 0.005} ${top + 86}, ${cx} ${top + 74}
    L ${cx} ${top + 30}
    C ${cx - w * 0.02} ${top + 20}, ${cx - w * 0.1} ${top + 20}, ${cx - w * 0.12} ${top + 28}
    L ${cx - w * 0.12} ${top + 48}
    C ${cx - w * 0.12} ${top + 58}, ${cx - w * 0.2} ${top + 58}, ${cx - w * 0.2} ${top + 48}
    L ${cx - w * 0.2} ${top + 26}
    C ${cx - w * 0.24} ${top + 16}, ${cx - w * 0.33} ${top + 16}, ${cx - w * 0.36} ${top + 4}
    Z`

  return (
    <svg viewBox="0 0 200 230" className={className} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true}>
      {title && <title>{title}</title>}
      <defs>
        <linearGradient id={`body-${uid}`} x1="0" x2="1">
          <stop offset="0" stopColor="#c9c9c2" />
          <stop offset="0.18" stopColor="#ecece7" />
          <stop offset="0.55" stopColor="#f7f7f3" />
          <stop offset="0.85" stopColor="#dededa" />
          <stop offset="1" stopColor="#bdbdb6" />
        </linearGradient>
        <linearGradient id={`metal-${uid}`} x1="0" x2="1">
          <stop offset="0" stopColor="#8e9092" />
          <stop offset="0.3" stopColor="#e9eaeb" />
          <stop offset="0.5" stopColor="#b9bbbd" />
          <stop offset="0.75" stopColor="#f4f4f5" />
          <stop offset="1" stopColor="#8a8c8e" />
        </linearGradient>
        <linearGradient id={`paint-${uid}`} x1="0" x2="1">
          <stop offset="0" stopColor={dark} />
          <stop offset="0.35" stopColor={color} />
          <stop offset="0.6" stopColor={light} />
          <stop offset="0.75" stopColor={color} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
        <radialGradient id={`shadow-${uid}`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#000" stopOpacity="0.22" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx={cx} cy={bottom + 6} rx={w * 0.58} ry="9" fill={`url(#shadow-${uid})`} />

      {/* alça */}
      {wide && (
        <path
          d={`M ${x0 + 2} ${top + 46} C ${x0 - 16} ${top + 70}, ${x0 - 12} ${top + 110}, ${x0 + 4} ${top + 118}`}
          fill="none"
          stroke="#9a9c9e"
          strokeWidth="3"
          strokeLinecap="round"
        />
      )}

      {/* corpo */}
      <path
        d={`M ${x0} ${top + 8} L ${x1} ${top + 8} L ${x1 - (wide ? 6 : 0)} ${bottom - 6} Q ${cx} ${bottom + 4} ${x0 + (wide ? 6 : 0)} ${bottom - 6} Z`}
        fill={`url(#body-${uid})`}
      />
      {wide && (
        <path d={`M ${x0 + 2} ${top + 60} Q ${cx} ${top + 68} ${x1 - 2} ${top + 60}`} fill="none" stroke="#000" strokeOpacity="0.06" strokeWidth="2" />
      )}
      {/* aro inferior */}
      <path
        d={`M ${x0 + (wide ? 6 : 0)} ${bottom - 8} Q ${cx} ${bottom + 2} ${x1 - (wide ? 6 : 0)} ${bottom - 8} L ${x1 - (wide ? 6 : 0)} ${bottom - 4} Q ${cx} ${bottom + 7} ${x0 + (wide ? 6 : 0)} ${bottom - 4} Z`}
        fill={`url(#metal-${uid})`}
      />

      {/* rótulo */}
      <rect x={x0 + w * 0.14} y={top + 92} width={w * 0.72} height={wide ? 70 : 76} rx="3" fill="#fbfbf8" />
      {lines.map((ln, i) => (
        <text
          key={i}
          x={cx}
          y={top + 92 + (wide ? 35 : 38) + (i - (lines.length - 1) / 2) * 17}
          textAnchor="middle"
          dominantBaseline="middle"
          fontFamily="Inter Variable, system-ui, sans-serif"
          fontWeight="650"
          fontSize={lines.length > 1 ? 14 : label!.length > 8 ? 15 : 18}
          letterSpacing="0.04em"
          fill="#2a2a28"
        >
          {ln}
        </text>
      ))}

      {/* tampa / borda */}
      <rect x={x0 - 4} y={top - 2} width={w + 8} height="12" rx="4" fill={`url(#metal-${uid})`} />
      <ellipse cx={cx} cy={top - 1} rx={w / 2 + 2} ry={wide ? 7 : 6} fill="#d6d7d8" />
      <ellipse cx={cx} cy={top - 1} rx={w / 2 - 6} ry={wide ? 4.5 : 4} fill="#bfc1c3" />

      {/* tinta escorrendo */}
      <path d={drip} fill={`url(#paint-${uid})`} />
      <path d={drip} fill="none" stroke={dark} strokeOpacity="0.35" strokeWidth="0.8" />
      <path
        d={`M ${cx + w * 0.035} ${top + 36} L ${cx + w * 0.035} ${top + 70}`}
        stroke="#fff"
        strokeOpacity="0.55"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d={`M ${cx - w * 0.17} ${top + 28} L ${cx - w * 0.17} ${top + 46}`}
        stroke="#fff"
        strokeOpacity="0.45"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  )
}

function splitLabel(label: string) {
  const up = label.toUpperCase()
  if (up.length <= 10) return [up]
  const parts = up.split(/[-\s]/)
  if (parts.length > 1) return [parts[0] + (up.includes('-') ? '-' : ''), parts.slice(1).join(' ')]
  return [up]
}

/** Rolo de pintura com a lã tingida. */
export function Roller({ color, className }: { color: string; className?: string }) {
  const uid = useId().replace(/[:]/g, '')
  return (
    <svg viewBox="0 0 200 230" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`wool-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(color, 0.3)} />
          <stop offset="0.5" stopColor={color} />
          <stop offset="1" stopColor={shade(color, -0.3)} />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="218" rx="70" ry="7" fill="#000" opacity="0.1" />
      <rect x="28" y="40" width="144" height="54" rx="22" fill={`url(#wool-${uid})`} />
      <path d="M172 67 h10 v44 h-82 v20" fill="none" stroke="#8d8f91" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />
      <rect x="88" y="128" width="24" height="86" rx="10" fill="#2a2a28" />
      <rect x="92" y="136" width="4" height="66" rx="2" fill="#fff" opacity="0.15" />
    </svg>
  )
}

/** Trincha com cerdas. */
export function Brush({ color, className }: { color: string; className?: string }) {
  return (
    <svg viewBox="0 0 200 230" className={className} aria-hidden="true">
      <ellipse cx="100" cy="218" rx="60" ry="7" fill="#000" opacity="0.1" />
      <path d="M86 20 h28 a6 6 0 0 1 6 6 v74 h-40 v-74 a6 6 0 0 1 6 -6 z" fill={color} />
      <path d="M92 28 v60" stroke="#fff" strokeOpacity="0.25" strokeWidth="4" strokeLinecap="round" />
      <rect x="66" y="100" width="68" height="34" rx="3" fill="#b9bbbd" />
      <rect x="66" y="104" width="68" height="6" fill="#e6e7e8" />
      <path d="M68 134 h64 l-4 74 q-28 8 -56 0 z" fill="#3a3530" />
      <path d="M76 140 l-1 62 M88 140 v66 M100 140 v68 M112 140 v66 M124 140 l1 62" stroke="#5a524a" strokeWidth="2" />
    </svg>
  )
}
