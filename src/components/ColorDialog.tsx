import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { gsap } from 'gsap'
import { brands, colorPrice, finishes, findColor, sizes } from '../data/brands'
import type { CanSize, Finish } from '../data/types'
import { inkOn, isNearWall } from '../lib/color'
import { formatBRL, priceInfo } from '../lib/price'
import { prefersReducedMotion } from '../hooks/useReducedMotion'
import { useStore } from '../state/store'
import { RollerWall } from './RollerWall'

const BASE = import.meta.env.BASE_URL

/**
 * Mini tela da cartela: abre ao tocar numa lata do carrossel.
 * No celular sobe como uma folha de baixo; no computador aparece no centro.
 */
export function ColorDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { selection, select, add, openDrawer, lenis } = useStore()
  const panelRef = useRef<HTMLDivElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const lastFocus = useRef<HTMLElement | null>(null)
  const titleId = useId()
  const [added, setAdded] = useState<string | null>(null)

  const bIndex = brands.findIndex((b) => b.id === selection.brandId)
  const brand = brands[bIndex]
  const chosen = findColor(selection.colorId)
  const chosenHere = chosen && chosen.brand.id === brand.id ? chosen : undefined

  // abrir / fechar: trava a rolagem da página e devolve o foco
  useEffect(() => {
    if (open) {
      lastFocus.current = document.activeElement as HTMLElement
      lenis.current?.stop()
      document.documentElement.style.overflow = 'hidden'
      requestAnimationFrame(() => panelRef.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus({ preventScroll: true }))
    } else {
      lenis.current?.start()
      document.documentElement.style.overflow = ''
      setAdded(null)
      lastFocus.current?.focus?.({ preventScroll: true })
    }
  }, [open, lenis])

  // Esc fecha e Tab fica preso na mini tela
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key !== 'Tab' || !panelRef.current) return
      const f = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])'),
      ).filter((el) => !(el instanceof HTMLInputElement && el.type === 'radio' && !el.checked))
      if (!f.length) return
      const first = f[0]
      const last = f[f.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  // as amostras entram em cascata ao abrir e ao trocar de marca
  useLayoutEffect(() => {
    if (!open || !gridRef.current || prefersReducedMotion()) return
    const items = gridRef.current.querySelectorAll('[data-swatch]')
    const tw = gsap.fromTo(
      items,
      { y: 18, opacity: 0, scale: 0.94 },
      { y: 0, opacity: 1, scale: 1, duration: 0.55, ease: 'back.out(1.8)', stagger: 0.035, delay: 0.12, clearProps: 'transform,opacity' },
    )
    return () => {
      tw.kill()
    }
  }, [open, brand.id])

  useEffect(() => {
    if (!added) return
    const t = window.setTimeout(() => setAdded(null), 4000)
    return () => window.clearTimeout(t)
  }, [added])

  const onGridKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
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

  const switchBrand = (d: number) => select({ brandId: brands[(bIndex + d + brands.length) % brands.length].id })

  const focusable = chosenHere ? chosenHere.color.id : brand.colors[0].id
  const price = colorPrice(brand, selection.size, selection.finish)
  const p = priceInfo(price)
  const finishLabel = finishes.find((f) => f.id === selection.finish)!.label
  const sizeLabel = sizes.find((s) => s.id === selection.size)!.label

  const onAdd = () => {
    if (!chosenHere) return
    add({
      key: `cor:${chosenHere.color.id}:${selection.finish}:${selection.size}`,
      name: `Tinta acrílica ${finishLabel.toLowerCase()}`,
      brand: brand.name,
      colorName: chosenHere.color.name,
      colorCode: chosenHere.color.code,
      hex: chosenHere.color.hex,
      finish: finishLabel,
      size: sizeLabel,
      unitPrice: price,
    })
    setAdded(`${chosenHere.color.name} · ${sizeLabel}`)
  }

  return createPortal(
    <div className={`fixed inset-0 z-50 ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open} inert={!open}>
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-ink/45 transition-opacity duration-500 ${open ? 'opacity-100' : 'opacity-0'}`}
      />
      <div className="pointer-events-none absolute inset-0 flex items-end justify-center md:items-center md:p-6">
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          data-lenis-prevent
          className={`pointer-events-auto flex max-h-[92svh] w-full flex-col overflow-hidden rounded-t-[1.75rem] bg-wall shadow-[0_-20px_60px_-20px_rgba(0,0,0,0.45)] transition-[transform,opacity,visibility] duration-500 ease-[var(--ease-paint)] md:max-h-[88svh] md:max-w-5xl md:rounded-[1.75rem] md:shadow-[0_40px_90px_-30px_rgba(0,0,0,0.55)] ${
            open ? 'visible translate-y-0 opacity-100 md:scale-100' : 'invisible translate-y-full opacity-100 md:translate-y-6 md:scale-[0.96] md:opacity-0'
          }`}
        >
          {/* puxador (celular) */}
          <div className="mx-auto mt-2.5 h-1.5 w-12 shrink-0 rounded-full bg-ink/15 md:hidden" aria-hidden="true" />

          <div className="flex shrink-0 items-center gap-3 border-b border-line px-4 py-3 sm:px-6">
            <img src={`${BASE}media/latas/lata-${brand.id}.webp`} alt="" width={620} height={701} className="h-12 w-auto shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-xs uppercase tracking-[0.18em] text-ink-soft">Cartela</p>
              <h2 id={titleId} className="font-display truncate text-2xl leading-tight font-[420] sm:text-3xl">
                {brand.name}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => switchBrand(-1)}
              aria-label="Marca anterior"
              className="grid size-11 shrink-0 place-items-center rounded-full border border-ink/20 hover:border-ink/60"
            >
              <Chevron d="M15 5l-7 7 7 7" />
            </button>
            <button
              type="button"
              onClick={() => switchBrand(1)}
              aria-label="Próxima marca"
              className="grid size-11 shrink-0 place-items-center rounded-full border border-ink/20 hover:border-ink/60"
            >
              <Chevron d="M9 5l7 7-7 7" />
            </button>
            <button
              type="button"
              onClick={onClose}
              data-autofocus
              aria-label="Fechar cartela"
              className="grid size-11 shrink-0 place-items-center rounded-full bg-ink text-wall hover:bg-ink/85"
            >
              <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto overscroll-contain px-4 pb-8 pt-5 sm:px-6">
            <div className="grid gap-8 md:grid-cols-12 md:gap-8">
              <div className="md:col-span-7">
                <div
                  ref={gridRef}
                  role="radiogroup"
                  aria-label={`Cores da cartela ${brand.name}`}
                  onKeyDown={onGridKey}
                  className="grid grid-cols-5 gap-x-2 gap-y-3 sm:gap-x-2.5 sm:gap-y-4"
                >
                  {brand.colors.map((c) => {
                    const active = c.id === selection.colorId
                    return (
                      <button
                        key={c.id}
                        data-swatch
                        type="button"
                        role="radio"
                        aria-checked={active}
                        tabIndex={c.id === focusable ? 0 : -1}
                        onClick={() => select({ colorId: c.id })}
                        className="group min-h-11 self-start text-left"
                      >
                        <span
                          className={`relative grid h-12 place-items-center rounded-xl sm:h-16 transition-[transform,box-shadow] duration-300 ease-[var(--ease-paint)] group-hover:-translate-y-1 group-hover:shadow-[0_10px_20px_-10px_rgba(0,0,0,0.45)] md:h-20 ${
                            isNearWall(c.hex) ? 'border border-line' : ''
                          } ${active ? 'ring-2 ring-ink ring-offset-2 ring-offset-wall' : ''}`}
                          style={{ backgroundColor: c.hex }}
                        >
                          {active && (
                            <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true" style={{ color: inkOn(c.hex) }}>
                              <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          )}
                        </span>
                        <span className="sr-only sm:not-sr-only sm:mt-1.5 sm:block sm:text-[0.85rem] sm:leading-tight sm:font-medium">{c.name}</span>
                        <span className="sr-only sm:not-sr-only sm:block sm:text-[0.7rem] sm:tabular-nums sm:text-ink-soft">{c.code}</span>
                      </button>
                    )
                  })}
                </div>
                <p className="mt-4 text-xs text-ink-soft">Nomes e códigos ilustrativos, não são os oficiais da marca.</p>

                <div className="mt-5">
                  <RollerWall color={chosenHere?.color.hex ?? brand.signature} label={chosenHere ? chosenHere.color.name : brand.name} />
                </div>
              </div>

              <div className="md:col-span-5" aria-live="polite">
                {chosenHere ? (
                  <>
                    <p className="text-xs uppercase tracking-[0.18em] text-ink-soft">
                      {brand.name} · {chosenHere.color.code}
                    </p>
                    <p className="font-display mt-2 text-4xl leading-none font-[420] tracking-[-0.01em]">{chosenHere.color.name}</p>
                  </>
                ) : (
                  <>
                    <p className="text-xs uppercase tracking-[0.18em] text-ink-soft">Nenhuma cor escolhida</p>
                    <p className="font-display mt-2 text-3xl leading-tight font-[420]">Toque numa cor da cartela.</p>
                  </>
                )}

                <fieldset className="mt-7">
                  <legend className="text-sm font-medium">Acabamento</legend>
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {finishes.map((f) => (
                      <Choice
                        key={f.id}
                        name="acabamento-dialog"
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
                        name="tamanho-dialog"
                        checked={selection.size === s.id}
                        onChange={() => select({ size: s.id as CanSize })}
                        label={`${s.name} ${s.label}`}
                      />
                    ))}
                  </div>
                </fieldset>

                <div className="mt-7 border-t border-line pt-5">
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
                  disabled={!chosenHere}
                  className="mt-6 inline-flex min-h-14 w-full items-center justify-center rounded-full border border-ink/80 bg-accent px-6 text-base font-medium text-accent-ink transition-[background-color,color,opacity] duration-700 disabled:cursor-not-allowed disabled:border-ink/20 disabled:bg-transparent disabled:text-ink-soft"
                >
                  Adicionar ao pedido
                </button>
                <p className="mt-3 min-h-6 text-sm" role="status">
                  {added && (
                    <>
                      {added} no pedido.{' '}
                      <button
                        type="button"
                        onClick={() => {
                          onClose()
                          openDrawer()
                        }}
                        className="min-h-11 font-medium text-accent-text underline underline-offset-4"
                      >
                        Ver pedido
                      </button>
                    </>
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}

function Chevron({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
      <path d={d} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function Choice({ name, checked, onChange, label }: { name: string; checked: boolean; onChange: () => void; label: string }) {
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
