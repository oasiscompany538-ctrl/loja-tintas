import { useEffect, useState } from 'react'
import { brands, colorPrice, finishes, findColor, sizes } from '../data/brands'
import type { CanSize, Finish } from '../data/types'
import { isNearWall } from '../lib/color'
import { formatBRL, priceInfo } from '../lib/price'
import { useStore } from '../state/store'
import { config } from '../data/config'
import { Carousel3D } from './Carousel3D'
import { DemoWall } from './DemoWall'

export function BrandsSection() {
  return (
    <section
      id="marcas"
      aria-labelledby="marcas-title"
      className="after-hero relative z-10 rounded-t-[2rem] bg-wall before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:-z-10 before:h-24 before:rounded-t-[inherit] before:shadow-[0_-40px_80px_-30px_rgba(0,0,0,0.55)] md:rounded-t-[3rem]"
    >
      <div className="mx-auto max-w-7xl px-5 pt-16 sm:px-8 md:pt-24">
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-ink-soft">Marcas</p>
        <div className="mt-3 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <h2 id="marcas-title" className="font-display max-w-[16ch] text-4xl leading-[1] font-[420] tracking-[-0.02em] text-balance sm:text-5xl md:text-6xl">
            Escolha a marca. Depois, a cor.
          </h2>
          <p className="max-w-[40ch] text-ink-soft">
            Gire as latas com o dedo ou o mouse e toque na marca. Depois escolha a cor na cartela e veja a tinta escorrer na parede.
          </p>
        </div>
      </div>
      <Carousel3D />
      <Palette />
    </section>
  )
}

function Palette() {
  const { selection, select, add, openDrawer } = useStore()
  const brand = brands.find((b) => b.id === selection.brandId)!
  const chosen = findColor(selection.colorId)
  const [added, setAdded] = useState<string | null>(null)

  useEffect(() => {
    if (!added) return
    const t = window.setTimeout(() => setAdded(null), 4000)
    return () => window.clearTimeout(t)
  }, [added])

  const onPick = (colorId: string) => select({ colorId })

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const btns = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('[role=radio]'))
    const cur = btns.findIndex((b) => b === document.activeElement)
    if (cur < 0) return
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    if (!step) return
    e.preventDefault()
    const next = btns[(cur + step + btns.length) % btns.length]
    next.focus()
    next.click()
  }

  const focusable = brand.colors.some((c) => c.id === selection.colorId) ? selection.colorId : brand.colors[0].id

  // o painel mostra a cor escolhida (pode ser de outra marca) ou um convite
  const pBrand = chosen?.brand ?? brand
  const price = colorPrice(pBrand, selection.size, selection.finish)
  const p = priceInfo(price)
  const finishLabel = finishes.find((f) => f.id === selection.finish)!.label
  const sizeLabel = sizes.find((s) => s.id === selection.size)!.label

  const onAdd = () => {
    if (!chosen) return
    add({
      key: `cor:${chosen.color.id}:${selection.finish}:${selection.size}`,
      name: `Tinta acrílica ${finishLabel.toLowerCase()}`,
      brand: chosen.brand.name,
      colorName: chosen.color.name,
      colorCode: chosen.color.code,
      hex: chosen.color.hex,
      finish: finishLabel,
      size: sizeLabel,
      unitPrice: price,
    })
    setAdded(`${chosen.color.name} · ${sizeLabel}`)
  }

  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-14 sm:px-8 md:pb-32">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-t border-line pt-8">
        <h3 className="text-sm font-medium uppercase tracking-[0.18em]">
          Cartela <span className="text-ink-soft">·</span> {brand.name}
        </h3>
        <p className="text-sm text-ink-soft">Nomes e códigos ilustrativos, não são os oficiais da marca.</p>
      </div>

      <div
        role="radiogroup"
        aria-label={`Cores da cartela ${brand.name}`}
        onKeyDown={onKeyDown}
        className="mt-6 grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 md:grid-cols-5"
      >
        {brand.colors.map((c) => {
          const active = c.id === selection.colorId
          return (
            <button
              key={c.id}
              type="button"
              role="radio"
              aria-checked={active}
              tabIndex={c.id === focusable ? 0 : -1}
              onClick={() => onPick(c.id)}
              className="group text-left"
            >
              <span
                className={`block h-20 rounded-xl transition-[transform,box-shadow] duration-300 ease-[var(--ease-paint)] group-hover:-translate-y-0.5 md:h-24 ${
                  isNearWall(c.hex) ? 'border border-line' : ''
                } ${active ? 'ring-2 ring-ink ring-offset-2 ring-offset-wall' : ''}`}
                style={{ backgroundColor: c.hex }}
              />
              <span className="mt-2 block text-[0.95rem] leading-tight font-medium">{c.name}</span>
              <span className="block text-xs tabular-nums text-ink-soft">
                {c.code} · {c.hex.toUpperCase()}
              </span>
            </button>
          )
        })}
      </div>

      <div className="mt-14 grid gap-8 md:grid-cols-12 md:gap-10">
        <div className="md:col-span-7">
          <DemoWall color={chosen?.color.hex ?? config.defaultAccent} label={chosen ? chosen.color.name : 'a cor de destaque'} />
        </div>

        <div className="md:col-span-5" aria-live="polite">
          {chosen ? (
            <>
              <p className="text-xs uppercase tracking-[0.18em] text-ink-soft">
                {chosen.brand.name} · {chosen.color.code}
              </p>
              <p className="font-display mt-2 text-4xl leading-none font-[420] tracking-[-0.01em] md:text-5xl">{chosen.color.name}</p>
            </>
          ) : (
            <>
              <p className="text-xs uppercase tracking-[0.18em] text-ink-soft">Nenhuma cor escolhida</p>
              <p className="font-display mt-2 text-3xl leading-tight font-[420] md:text-4xl">Toque em uma cor da cartela.</p>
            </>
          )}

          <fieldset className="mt-8">
            <legend className="text-sm font-medium">Acabamento</legend>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {finishes.map((f) => (
                <Choice
                  key={f.id}
                  name="acabamento"
                  checked={selection.finish === f.id}
                  onChange={() => select({ finish: f.id as Finish })}
                  label={f.label}
                />
              ))}
            </div>
            <p className="mt-2 text-sm text-ink-soft">{finishes.find((f) => f.id === selection.finish)!.note}.</p>
          </fieldset>

          <fieldset className="mt-6">
            <legend className="text-sm font-medium">Tamanho</legend>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {sizes.map((s) => (
                <Choice
                  key={s.id}
                  name="tamanho"
                  checked={selection.size === s.id}
                  onChange={() => select({ size: s.id as CanSize })}
                  label={`${s.name} ${s.label}`}
                />
              ))}
            </div>
          </fieldset>

          <div className="mt-8 border-t border-line pt-6">
            <p className="text-sm text-ink-soft">
              {formatBRL(p.base)} · ou {p.installments}x de {formatBRL(p.installment)} sem juros
            </p>
            <p className="mt-1 text-3xl font-medium tracking-tight tabular-nums">
              {formatBRL(p.pix)} <span className="text-base font-normal text-ink-soft">no PIX</span>
            </p>
            <p className="mt-1 text-xs text-ink-soft">Valores ilustrativos.</p>
          </div>

          <button
            type="button"
            onClick={onAdd}
            disabled={!chosen}
            className="mt-6 inline-flex min-h-14 w-full items-center justify-center rounded-full border border-ink/80 bg-accent px-6 text-base font-medium text-accent-ink transition-[background-color,color,opacity] duration-700 disabled:cursor-not-allowed disabled:border-ink/20 disabled:bg-transparent disabled:text-ink-soft"
          >
            Adicionar ao pedido
          </button>
          <p className="mt-3 min-h-6 text-sm" role="status">
            {added && (
              <>
                {added} no pedido.{' '}
                <button type="button" onClick={openDrawer} className="min-h-11 font-medium text-accent-text underline underline-offset-4">
                  Ver pedido
                </button>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  )
}

export function Choice({ name, checked, onChange, label }: { name: string; checked: boolean; onChange: () => void; label: string }) {
  return (
    <label
      className={`relative flex min-h-12 cursor-pointer items-center justify-center rounded-full border px-3 text-center text-sm transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink ${
        checked ? 'border-ink bg-ink text-wall' : 'border-ink/25 hover:border-ink/60'
      }`}
    >
      <input type="radio" name={name} checked={checked} onChange={onChange} className="sr-only" />
      {label}
    </label>
  )
}
