import { useId, useMemo, useState } from 'react'
import { brands, colorPrice, finishes, findColor } from '../data/brands'
import { isNearWall } from '../lib/color'
import { DOOR_AREA, WINDOW_AREA, bestCans, estimate } from '../lib/paint'
import { formatBRL, formatLiters, priceInfo } from '../lib/price'
import { useStore } from '../state/store'

const num = (v: string) => {
  const n = parseFloat(v.replace(',', '.'))
  return Number.isFinite(n) ? n : 0
}
const fmt = (n: number, d = 2) => n.toLocaleString('pt-BR', { maximumFractionDigits: d })

export function Calculator() {
  const { selection, add, openDrawer, scrollTo } = useStore()
  const [v, setV] = useState({ width: '4', height: '2,7', doors: '1', windows: '1', coats: '2', yield: '10' })
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement>) => setV((s) => ({ ...s, [k]: e.target.value }))

  const chosen = findColor(selection.colorId)
  const brand = chosen?.brand ?? brands.find((b) => b.id === selection.brandId)!
  const finishLabel = finishes.find((f) => f.id === selection.finish)!.label
  const p18 = colorPrice(brand, '18', selection.finish)
  const p36 = colorPrice(brand, '3.6', selection.finish)

  const r = useMemo(() => {
    const e = estimate({
      width: num(v.width),
      height: num(v.height),
      doors: Math.round(num(v.doors)),
      windows: Math.round(num(v.windows)),
      coats: Math.round(num(v.coats)),
      yieldPerLiter: num(v.yield),
    })
    return { ...e, cans: bestCans(e.liters, p18, p36) }
  }, [v, p18, p36])

  const [done, setDone] = useState(false)
  const onAdd = () => {
    if (!chosen) return
    const base = {
      name: `Tinta acrílica ${finishLabel.toLowerCase()}`,
      brand: chosen.brand.name,
      colorName: chosen.color.name,
      colorCode: chosen.color.code,
      hex: chosen.color.hex,
      finish: finishLabel,
    }
    if (r.cans.n18) add({ ...base, key: `cor:${chosen.color.id}:${selection.finish}:18`, size: '18 L', unitPrice: p18 }, r.cans.n18)
    if (r.cans.n36) add({ ...base, key: `cor:${chosen.color.id}:${selection.finish}:3.6`, size: '3,6 L', unitPrice: p36 }, r.cans.n36)
    setDone(true)
    window.setTimeout(() => setDone(false), 4000)
  }

  const combo = [
    r.cans.n18 ? `${r.cans.n18} ${r.cans.n18 > 1 ? 'latas' : 'lata'} de 18 L` : '',
    r.cans.n36 ? `${r.cans.n36} ${r.cans.n36 > 1 ? 'galões' : 'galão'} de 3,6 L` : '',
  ]
    .filter(Boolean)
    .join(' + ')

  return (
    <section id="calculadora" aria-labelledby="calc-title" className="border-t border-line bg-wall">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-24 sm:px-8 md:grid-cols-12 md:py-32">
        <div className="md:col-span-5">
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-ink-soft">Calculadora</p>
          <h2 id="calc-title" className="font-display mt-3 max-w-[14ch] text-4xl leading-[1] font-[420] tracking-[-0.02em] text-balance sm:text-5xl md:text-6xl">
            Quanto de tinta a sua parede pede.
          </h2>
          <p className="mt-6 max-w-[42ch] text-ink-soft">
            Informe as medidas. Descontamos {fmt(DOOR_AREA)} m² por porta e {fmt(WINDOW_AREA)} m² por janela. O rendimento vem preenchido com
            um valor comum e pode ser trocado pelo que está na lata.
          </p>
        </div>

        <div className="md:col-span-7">
          <div className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3">
            <Field label="Largura total" unit="m" value={v.width} onChange={set('width')} hint="Soma das paredes" />
            <Field label="Altura" unit="m" value={v.height} onChange={set('height')} />
            <Field label="Demãos" value={v.coats} onChange={set('coats')} integer />
            <Field label="Portas" value={v.doors} onChange={set('doors')} integer />
            <Field label="Janelas" value={v.windows} onChange={set('windows')} integer />
            <Field label="Rendimento" unit="m²/L" value={v.yield} onChange={set('yield')} hint="Por demão" />
          </div>

          <div className="mt-10 border-t border-line pt-8" aria-live="polite">
            <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
              <Stat label="Área a pintar" value={`${fmt(r.net, 1)} m²`} />
              <Stat label="Tinta necessária" value={formatLiters(Math.ceil(r.liters * 10) / 10)} />
              <Stat label="Comprar" value={r.cans.total ? formatLiters(r.cans.total) : '—'} />
            </div>

            <div className="mt-8 flex items-center gap-4">
              <span
                className={`size-12 shrink-0 rounded-full ${chosen && isNearWall(chosen.color.hex) ? 'border border-line' : ''} ${chosen ? '' : 'border border-dashed border-ink/40'}`}
                style={{ backgroundColor: chosen?.color.hex ?? 'transparent' }}
                aria-hidden="true"
              />
              <div className="text-sm">
                {chosen ? (
                  <p>
                    <span className="font-medium">{chosen.color.name}</span> · {chosen.brand.name} · {finishLabel}
                  </p>
                ) : (
                  <p>Nenhuma cor escolhida ainda.</p>
                )}
                <button
                  type="button"
                  onClick={() => scrollTo('#marcas')}
                  className="min-h-11 font-medium text-accent-text underline underline-offset-4"
                >
                  {chosen ? 'Trocar cor' : 'Escolher na cartela'}
                </button>
              </div>
            </div>

            {r.cans.total > 0 && (
              <p className="mt-6 text-lg">
                Sugestão: <span className="font-medium">{combo}</span>
                {chosen && (
                  <span className="text-ink-soft">
                    {' '}
                    · {formatBRL(priceInfo(r.cans.cost).pix)} no PIX
                  </span>
                )}
              </p>
            )}

            <button
              type="button"
              onClick={onAdd}
              disabled={!chosen || r.cans.total === 0}
              className="mt-6 inline-flex min-h-14 w-full items-center justify-center rounded-full border border-ink/80 bg-accent px-6 text-base font-medium text-accent-ink transition-[background-color,color] duration-700 disabled:cursor-not-allowed disabled:border-ink/20 disabled:bg-transparent disabled:text-ink-soft sm:w-auto"
            >
              Adicionar latas ao pedido
            </button>
            <p className="mt-3 min-h-6 text-sm" role="status">
              {done && (
                <>
                  Latas adicionadas.{' '}
                  <button type="button" onClick={openDrawer} className="min-h-11 font-medium text-accent-text underline underline-offset-4">
                    Ver pedido
                  </button>
                </>
              )}
            </p>
            <p className="mt-2 max-w-[60ch] text-sm text-ink-soft">
              Estimativa. O consumo real muda com a porosidade da superfície, a cor anterior e a aplicação. Na dúvida, confirme conosco antes de
              comprar.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

function Field({
  label,
  unit,
  value,
  onChange,
  hint,
  integer,
}: {
  label: string
  unit?: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  hint?: string
  integer?: boolean
}) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <div className="relative mt-2">
        <input
          id={id}
          aria-describedby={hint ? `${id}-hint` : undefined}
          inputMode={integer ? 'numeric' : 'decimal'}
          value={value}
          onChange={onChange}
          onFocus={(e) => e.currentTarget.select()}
          className="min-h-12 w-full rounded-xl border border-ink/25 bg-wall px-4 pr-14 text-lg tabular-nums hover:border-ink/60"
        />
        {unit && <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-ink-soft">{unit}</span>}
      </div>
      {hint && <p id={`${id}-hint`} className="mt-1 text-xs text-ink-soft">{hint}</p>}
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-[0.16em] text-ink-soft">{label}</p>
      <p className="font-display mt-1 text-3xl leading-none tabular-nums md:text-4xl">{value}</p>
    </div>
  )
}
