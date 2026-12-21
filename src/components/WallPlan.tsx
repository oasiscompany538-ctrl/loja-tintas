import { useId } from 'react'


const DOOR = { w: 0.8, h: 2.1 }
const WIN = { w: 1.2, h: 1.2, sill: 1 }
const VW = 640
const VH = 400
const fmt = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 2 })

/**
 * A parede da calculadora, desenhada em escala: portas e janelas no lugar,
 * a cor escolhida em demãos e as medidas escritas em fita crepe.
 */
export function WallPlan({
  width,
  height,
  doors,
  windows,
  coats,
  hex,
  colorName,
}: {
  width: number
  height: number
  doors: number
  windows: number
  coats: number
  hex: string | null
  colorName?: string
}) {
  const id = useId().replace(/:/g, '')
  const w = Math.min(Math.max(width, 0.5), 60)
  const h = Math.min(Math.max(height, 0.5), 12)
  // cabe na área útil (com espaço para as fitas de medida à esquerda e embaixo)
  const s = Math.min((VW - 90) / w, (VH - 90) / h)
  const ww = w * s
  const wh = h * s
  const x0 = 64 + (VW - 90 - ww) / 2
  const floor = VH - 58
  const y0 = floor - wh

  // portas e janelas distribuídas pela largura, só as que cabem
  const items: { kind: 'door' | 'win'; w: number }[] = []
  for (let i = 0; i < Math.min(doors, 20); i++) items.push({ kind: 'door', w: DOOR.w })
  for (let i = 0; i < Math.min(windows, 20); i++) items.push({ kind: 'win', w: WIN.w })
  const gap = 0.35
  const fits: typeof items = []
  let used = gap
  for (const it of items) {
    if (used + it.w + gap > w) break
    if (it.kind === 'door' && DOOR.h > h - 0.1) continue
    if (it.kind === 'win' && WIN.sill + WIN.h > h - 0.1) continue
    fits.push(it)
    used += it.w + gap
  }
  const hidden = items.length - fits.length
  const spare = (w - used) / (fits.length + 1)
  let cx = gap + spare
  const placed = fits.map((it) => {
    const x = cx
    cx += it.w + gap + spare
    return { ...it, x }
  })

  const paint = hex ? 1 - Math.pow(0.42, Math.max(1, Math.min(coats, 4))) : 0

  return (
    <figure className="m-0">
      <svg
        viewBox={`0 0 ${VW} ${VH}`}
        className="block h-auto w-full overflow-visible"
        role="img"
        aria-label={`Parede de ${fmt(w)} por ${fmt(h)} metros, com ${doors} ${doors === 1 ? 'porta' : 'portas'} e ${windows} ${windows === 1 ? 'janela' : 'janelas'}${hex ? `, pintada de ${colorName}` : ''}.`}
      >
        <defs>
          <pattern id={`${id}-hatch`} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="10" strokeOpacity="0.14" strokeWidth="2" style={{ stroke: 'var(--color-esmalte)' }} />
          </pattern>
          <filter id={`${id}-shadow`} x="-5%" y="-5%" width="110%" height="120%">
            <feDropShadow dx="0" dy="10" stdDeviation="9" floodOpacity="0.28" style={{ floodColor: 'var(--color-esmalte)' }} />
          </filter>
        </defs>

        {/* chão */}
        <line x1="0" x2={VW} y1={floor} y2={floor} strokeWidth="1.5" style={{ stroke: 'var(--color-esmalte)' }} />

        {/* parede crua e a demão por cima */}
        <g filter={`url(#${id}-shadow)`}>
          <rect x={x0} y={y0} width={ww} height={wh} style={{ fill: 'var(--color-cal)' }} />
        </g>
        {hex ? (
          <rect x={x0} y={y0} width={ww} height={wh} fill={hex} fillOpacity={paint} style={{ transition: 'fill 700ms, fill-opacity 700ms' }} />
        ) : (
          <rect x={x0} y={y0} width={ww} height={wh} fill={`url(#${id}-hatch)`} />
        )}
        <rect x={x0} y={y0} width={ww} height={wh} fill="none" strokeWidth="1.5" style={{ stroke: 'var(--color-esmalte)' }} />

        {/* portas e janelas */}
        {placed.map((it, i) =>
          it.kind === 'door' ? (
            <g key={i}>
              <rect x={x0 + it.x * s} y={floor - DOOR.h * s} width={DOOR.w * s} height={DOOR.h * s} strokeWidth="1.5" style={{ fill: 'var(--color-porta)', stroke: 'var(--color-esmalte)' }} />
              <circle cx={x0 + (it.x + DOOR.w - 0.12) * s} cy={floor - 1.05 * s} r={Math.max(2, 0.035 * s)} style={{ fill: 'var(--color-esmalte)' }} />
            </g>
          ) : (
            <g key={i}>
              <rect x={x0 + it.x * s} y={floor - (WIN.sill + WIN.h) * s} width={WIN.w * s} height={WIN.h * s} strokeWidth="1.5" style={{ fill: 'var(--color-vidro)', stroke: 'var(--color-esmalte)' }} />
              <line x1={x0 + (it.x + WIN.w / 2) * s} x2={x0 + (it.x + WIN.w / 2) * s} y1={floor - (WIN.sill + WIN.h) * s} y2={floor - WIN.sill * s} strokeWidth="1.5" style={{ stroke: 'var(--color-esmalte)' }} />
            </g>
          ),
        )}

        {/* medidas em fita crepe */}
        <TapeLabel x={x0} y={floor + 14} length={ww} text={`${fmt(w)} m`} />
        <TapeLabel x={x0 - 46} y={y0} length={wh} text={`${fmt(h)} m`} vertical />
      </svg>
      <figcaption className="mt-3 text-sm text-ink-soft">
        {hex ? `${colorName}, ${coats} ${coats === 1 ? 'demão' : 'demãos'}.` : 'Escolha uma cor para ver a parede pintada.'}
        {hidden > 0 && ` ${hidden} ${hidden === 1 ? 'abertura não coube' : 'aberturas não couberam'} no desenho, mas entram na conta.`}
      </figcaption>
    </figure>
  )
}

function TapeLabel({ x, y, length, text, vertical }: { x: number; y: number; length: number; text: string; vertical?: boolean }) {
  const t = 24
  return (
    <g transform={vertical ? `translate(${x} ${y + length}) rotate(-90)` : `translate(${x} ${y})`}>
      <rect width={length} height={t} style={{ fill: 'var(--color-fita)' }} />
      <rect width={length} height={t} fill="none" strokeOpacity="0.12" style={{ stroke: 'var(--color-esmalte)' }} />
      <text
        x={length / 2}
        y={t / 2 + 1}
        textAnchor="middle"
        dominantBaseline="middle"
        style={{ fill: 'var(--color-esmalte)', font: '650 14px "Archivo Variable", sans-serif', fontStretch: '80%' }}
      >
        {text}
      </text>
    </g>
  )
}
