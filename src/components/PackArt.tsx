import { useId } from 'react'
import type { CatalogItem, Tone } from '../data/catalog'

/** Gotas de água paradas sobre o rótulo: o produto segura a água. */
const DROPS: Array<[number, number, number]> = [
  [0.16, 0.66, 1],
  [0.5, 0.7, 0.75],
  [0.84, 0.63, 1.15],
]

/**
 * Embalagens de impermeabilizante desenhadas em SVG (sem marca): balde, lata, caixa, galão ou pote.
 * O tom aparece na tampa ou na faixa do rótulo e numa gota do produto escorrida pela borda.
 */
export function PackArt({ item, tone, className }: { item: CatalogItem; tone: Tone; className?: string }) {
  const u = useId().replace(/:/g, '')
  const id = (n: string) => `${u}-${n}`
  const url = (n: string) => `url(#${id(n)})`
  const kind = item.pack ?? 'balde'
  const ink = 'var(--color-esmalte)'

  // rótulo: área de papel (x, y, largura, altura)
  const L = {
    balde: [84, 132, 132, 104],
    lata: [70, 128, 160, 104],
    caixa: [88, 146, 124, 100],
    galao: [96, 142, 108, 104],
    pote: [94, 172, 112, 88],
  }[kind]
  const [lx, ly, lw, lh] = L

  const words = (item.short ?? item.name).split(' ')
  const lines = words.length > 1 && (item.short ?? item.name).length > 13 ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')] : [words.join(' ')]
  const fs = kind === 'pote' ? 13 : 17

  const pot = kind === 'pote'
  const strip = pot ? 9 : 13
  const label = (
    <g>
      {/* rótulo preto, faixa da cor do produto embaixo */}
      <rect x={lx} y={ly} width={lw} height={lh} rx="3" style={{ fill: ink }} />
      <rect x={lx + 6} y={ly + lh - strip - 6} width={lw - 12} height={strip} rx="1.5" fill={tone.hex} stroke="#eeeeea" strokeOpacity="0.5" />
      <text x={lx + lw / 2} textAnchor="middle" style={{ fill: 'var(--color-cal)', font: `720 ${fs}px "Archivo Variable", sans-serif`, fontStretch: '72%' }}>
        {lines.map((t, i) => (
          <tspan key={i} x={lx + lw / 2} y={ly + (pot ? 19 : 26) + i * (fs + 1)}>
            {t}
          </tspan>
        ))}
      </text>
      <text
        x={lx + 8}
        y={ly + lh - strip - (pot ? 11 : 14)}
        style={{ fill: 'var(--color-laranja)', font: `600 ${pot ? 7 : 8.5}px "Archivo Variable", sans-serif`, letterSpacing: '0.03em' }}
      >
        impermeabilizante
      </text>
      {/* gotas d'água */}
      {DROPS.map(([fx, fy, k0], i) => {
        const k = Math.min(k0, pot ? 0.7 : 1)
        const cx = lx + fx * lw
        // entre o nome e a palavra "impermeabilizante", sem cobrir texto
        const nameBottom = ly + (pot ? 19 : 26) + (lines.length - 1) * (fs + 1) + 4
        const textTop = ly + lh - strip - (pot ? 11 : 14) - 9
        const cy = (nameBottom + textTop) / 2 + (fy - 0.66) * 20
        return (
          <g key={i} transform={`translate(${cx} ${cy}) scale(${k})`}>
            <ellipse cx="1.2" cy="2.6" rx="6.5" ry="6" fill="#000" opacity="0.35" />
            <ellipse rx="6.5" ry="6.5" fill={url('drop')} />
            <ellipse cx="-2.2" cy="-2.4" rx="2" ry="1.4" fill="#fff" opacity="0.9" />
          </g>
        )
      })}
    </g>
  )

  // um fio do produto escorrendo pela borda, na cor do tom
  const drip = (x: number, y: number, len: number) => (
    <path
      d={`M${x - 7} ${y} h14 v${len - 6} a7 7 0 0 1 -14 0 Z`}
      fill={tone.hex}
      stroke="#000"
      strokeOpacity="0.12"
    />
  )

  let body: React.ReactNode
  if (kind === 'balde') {
    body = (
      <>
        <path d="M60 108 Q150 18 240 108" fill="none" stroke={url('steel')} strokeWidth="5" />
        <path d="M58 92 L242 92 L226 274 Q150 282 74 274 Z" fill={url('plastic')} />
        <path d="M58 92 L242 92 L226 274 Q150 282 74 274 Z" fill={url('shadeH')} stroke="#000" strokeOpacity="0.18" strokeWidth="1.5" />
        <rect x="50" y="72" width="200" height="24" rx="5" fill={tone.hex} />
        <rect x="50" y="72" width="200" height="24" rx="5" fill={url('shadeV')} stroke="#000" strokeOpacity="0.18" strokeWidth="1.5" />
        {drip(196, 92, 30)}
        {label}
      </>
    )
  } else if (kind === 'lata') {
    body = (
      <>
        <path d="M62 82 L238 82 L238 262 Q150 280 62 262 Z" fill={url('steel')} />
        <ellipse cx="150" cy="82" rx="88" ry="14" fill="#cfd2d1" stroke="#8a8d8c" strokeWidth="2" />
        <ellipse cx="150" cy="82" rx="74" ry="10" fill={tone.hex} />
        <ellipse cx="150" cy="82" rx="74" ry="10" fill={url('shadeV')} />
        {label}
        {drip(110, 86, 36)}
      </>
    )
  } else if (kind === 'caixa') {
    body = (
      <>
        <path d="M70 102 L104 76 L262 76 L230 102 Z" fill="#c79d68" />
        <path d="M230 102 L262 76 L262 248 L230 274 Z" fill="#9d7646" />
        <rect x="70" y="102" width="160" height="172" fill="#b88b55" />
        <path d="M70 102 L230 102" stroke="#000" strokeOpacity="0.15" />
        <rect x="140" y="102" width="20" height="40" fill="#000" opacity="0.08" />
        {label}
      </>
    )
  } else if (kind === 'galao') {
    body = (
      <>
        <rect x="180" y="58" width="30" height="16" rx="3" fill={tone.hex} stroke="#000" strokeOpacity="0.25" />
        <rect x="184" y="70" width="22" height="22" fill={url('plastic')} />
        <path d="M84 120 Q84 92 112 92 L200 92 Q218 92 218 112 L218 258 Q218 274 200 274 L100 274 Q84 274 84 258 Z" fill={url('plastic')} />
        <path d="M84 120 Q84 92 112 92 L200 92 Q218 92 218 112 L218 258 Q218 274 200 274 L100 274 Q84 274 84 258 Z" fill={url('shadeH')} stroke="#000" strokeOpacity="0.18" strokeWidth="1.5" />
        <rect x="104" y="100" width="54" height="22" rx="11" fill="#000" opacity="0.14" />
        {label}
      </>
    )
  } else {
    body = (
      <>
        <path d="M78 160 L222 160 L212 268 Q150 276 88 268 Z" fill={url('plastic')} />
        <path d="M78 160 L222 160 L212 268 Q150 276 88 268 Z" fill={url('shadeH')} stroke="#000" strokeOpacity="0.18" strokeWidth="1.5" />
        <rect x="70" y="140" width="160" height="24" rx="5" fill={tone.hex} />
        <rect x="70" y="140" width="160" height="24" rx="5" fill={url('shadeV')} stroke="#000" strokeOpacity="0.18" strokeWidth="1.5" />
        {label}
      </>
    )
  }

  return (
    <svg viewBox="0 0 300 300" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={id('steel')} x1="0" x2="1">
          <stop offset="0" stopColor="#8d8f8f" />
          <stop offset="0.35" stopColor="#e9ebea" />
          <stop offset="0.55" stopColor="#b9bcbb" />
          <stop offset="1" stopColor="#6f7272" />
        </linearGradient>
        <linearGradient id={id('plastic')} x1="0" x2="1">
          <stop offset="0" stopColor="#d9dad6" />
          <stop offset="0.4" stopColor="#fbfbf8" />
          <stop offset="1" stopColor="#c9cac5" />
        </linearGradient>
        <linearGradient id={id('shadeV')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.45" />
          <stop offset="0.4" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.3" />
        </linearGradient>
        <linearGradient id={id('shadeH')} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.12" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0.1" />
          <stop offset="1" stopColor="#000" stopOpacity="0.18" />
        </linearGradient>
        <radialGradient id={id('drop')} cx="0.38" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#f2fbff" stopOpacity="0.25" />
          <stop offset="0.65" stopColor="#9ec4d4" stopOpacity="0.35" />
          <stop offset="1" stopColor="#d8eef6" stopOpacity="0.85" />
        </radialGradient>
      </defs>
      <ellipse cx="150" cy="276" rx="104" ry="9" fill="#000" opacity="0.18" />
      {body}
    </svg>
  )
}
