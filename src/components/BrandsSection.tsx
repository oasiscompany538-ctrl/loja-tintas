import { useCallback, useEffect, useRef, useState } from 'react'
import { brands, colorPrice, finishes, findColor, sizes } from '../data/brands'
import type { CanSize, Finish } from '../data/types'
import { isNearWall } from '../lib/color'
import { formatBRL, priceInfo } from '../lib/price'
import { prefersReducedMotion } from '../hooks/useReducedMotion'
import { useStore } from '../state/store'
import { config } from '../data/config'
import { Can } from './Can'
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
            Arraste as latas ou use as setas. Toque em uma cor da cartela para ver a tinta escorrer na parede.
          </p>
        </div>
      </div>
      <BrandCarousel />
      <Palette />
    </section>
  )
}

function BrandCarousel() {
  const { selection, select } = useStore()
  const trackRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([])
  const drag = useRef({ active: false, startX: 0, startLeft: 0, moved: false })
  const settleTimer = useRef<number | undefined>(undefined)
  const index = brands.findIndex((b) => b.id === selection.brandId)

  const centerOn = useCallback((i: number, smooth = true) => {
    const track = trackRef.current
    const item = itemRefs.current[i]
    if (!track || !item) return
    const left = item.offsetLeft - (track.clientWidth - item.clientWidth) / 2
    track.scrollTo({ left, behavior: smooth && !prefersReducedMotion() ? 'smooth' : 'auto' })
  }, [])

  const nearestIndex = () => {
    const track = trackRef.current!
    const mid = track.scrollLeft + track.clientWidth / 2
    let best = 0
    let dist = Infinity
    itemRefs.current.forEach((el, i) => {
      if (!el) return
      const d = Math.abs(el.offsetLeft + el.clientWidth / 2 - mid)
      if (d < dist) {
        dist = d
        best = i
      }
    })
    return best
  }

  const choose = (i: number, focus = false) => {
    const n = (i + brands.length) % brands.length
    select({ brandId: brands[n].id })
    centerOn(n)
    if (focus) itemRefs.current[n]?.focus({ preventScroll: true })
  }

  // centraliza a marca escolhida (ao montar sem animação)
  const first = useRef(true)
  useEffect(() => {
    centerOn(index, !first.current)
    first.current = false
  }, [index, centerOn])

  useEffect(() => {
    const onResize = () => centerOn(index, false)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [index, centerOn])

  // quando o arraste/scroll horizontal para, a lata do centro vira a escolhida
  const onScroll = () => {
    window.clearTimeout(settleTimer.current)
    settleTimer.current = window.setTimeout(() => {
      if (drag.current.active) return
      const n = nearestIndex()
      if (brands[n].id !== selection.brandId) select({ brandId: brands[n].id })
    }, 140)
  }

  // arrastar com o mouse (o toque usa a rolagem nativa)
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return
    const track = trackRef.current!
    drag.current = { active: true, startX: e.clientX, startLeft: track.scrollLeft, moved: false }
    track.style.scrollSnapType = 'none'
    track.style.scrollBehavior = 'auto'
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d.active) return
    const dx = e.clientX - d.startX
    if (Math.abs(dx) > 4 && !d.moved) {
      d.moved = true
      trackRef.current!.setPointerCapture(e.pointerId)
    }
    if (d.moved) trackRef.current!.scrollLeft = d.startLeft - dx
  }
  const endDrag = () => {
    const d = drag.current
    if (!d.active) return
    d.active = false
    const track = trackRef.current!
    if (d.moved) {
      const n = nearestIndex()
      select({ brandId: brands[n].id })
      centerOn(n)
    }
    window.setTimeout(() => {
      track.style.scrollSnapType = ''
      track.style.scrollBehavior = ''
    }, 450)
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    const map: Record<string, number> = { ArrowRight: index + 1, ArrowDown: index + 1, ArrowLeft: index - 1, ArrowUp: index - 1, Home: 0, End: brands.length - 1 }
    if (e.key in map) {
      e.preventDefault()
      choose(map[e.key], true)
    }
  }

  return (
    <div className="relative mt-10 md:mt-14">
      <div
        ref={trackRef}
        role="radiogroup"
        aria-label="Marcas"
        onScroll={onScroll}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={(e) => {
          if (drag.current.moved) {
            e.preventDefault()
            e.stopPropagation()
            drag.current.moved = false
          }
        }}
        onKeyDown={onKeyDown}
        className="no-scrollbar flex cursor-grab snap-x snap-mandatory items-end gap-2 overflow-x-auto overscroll-x-contain px-[calc(50%-80px)] pb-4 pt-6 select-none active:cursor-grabbing md:gap-6 md:px-[calc(50%-120px)]"
      >
        {brands.map((b, i) => {
          const active = i === index
          return (
            <button
              key={b.id}
              ref={(el) => {
                itemRefs.current[i] = el
              }}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={b.name}
              tabIndex={active ? 0 : -1}
              onClick={() => choose(i)}
              draggable={false}
              className="group w-[160px] shrink-0 snap-center rounded-2xl md:w-[240px]"
            >
              <Can
                color={b.signature}
                label={b.name}
                className={`pointer-events-none mx-auto w-full transition-[transform,opacity,filter] duration-500 ease-[var(--ease-paint)] ${
                  active ? 'scale-100 opacity-100' : 'scale-[0.72] opacity-60 saturate-[0.6] group-hover:opacity-90'
                }`}
              />
            </button>
          )
        })}
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <button
          type="button"
          onClick={() => choose(index - 1, false)}
          aria-label="Marca anterior"
          className="grid size-12 place-items-center rounded-full border border-ink/25 hover:border-ink/70"
        >
          <Arrow dir="left" />
        </button>
        <p className="text-center text-sm text-ink-soft" aria-live="polite">
          <span className="font-display text-2xl text-ink">{brands[index].name}</span>
          <span className="ml-2 tabular-nums">
            {index + 1}/{brands.length}
          </span>
        </p>
        <button
          type="button"
          onClick={() => choose(index + 1, false)}
          aria-label="Próxima marca"
          className="grid size-12 place-items-center rounded-full border border-ink/25 hover:border-ink/70"
        >
          <Arrow dir="right" />
        </button>
      </div>
    </div>
  )
}

function Arrow({ dir }: { dir: 'left' | 'right' }) {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
      <path d={dir === 'left' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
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
