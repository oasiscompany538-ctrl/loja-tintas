import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { brands, colorPrice, finishes, findColor, sizes } from '../data/brands'
import type { CanSize, Finish } from '../data/types'
import { inkOn, isNearWall } from '../lib/color'
import { formatBRL, priceInfo } from '../lib/price'
import { prefersReducedMotion } from '../hooks/useReducedMotion'
import { useStore } from '../state/store'
import { RollerWall } from './RollerWall'
import { Choice } from './Choice'
import { Sheet } from './Sheet'

const BASE = import.meta.env.BASE_URL

/**
 * Mini tela da cartela: abre ao tocar numa lata do carrossel.
 * No celular sobe como uma folha de baixo; no computador aparece no centro.
 */
export function ColorDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { selection, select, add, openDrawer } = useStore()
  const gridRef = useRef<HTMLDivElement>(null)
  const [added, setAdded] = useState<string | null>(null)

  const bIndex = brands.findIndex((b) => b.id === selection.brandId)
  const brand = brands[bIndex]
  const chosen = findColor(selection.colorId)
  const chosenHere = chosen && chosen.brand.id === brand.id ? chosen : undefined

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
    if (!open) setAdded(null)
  }, [open])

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

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={brand.name}
      thumb={<img src={`${BASE}media/latas/lata-${brand.id}.webp`} alt="" width={620} height={701} className="h-12 w-auto" />}
      onPrev={() => switchBrand(-1)}
      onNext={() => switchBrand(1)}
      prevLabel="Marca anterior"
      nextLabel="Próxima marca"
      closeLabel="Fechar cartela"
    >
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
                          className={`relative grid h-12 place-items-center rounded-field sm:h-16 transition-[transform,box-shadow] duration-quick ease-[var(--ease-paint)] group-hover:-translate-y-1 group-hover:shadow-lift md:h-20 ${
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
                        <span className="sr-only sm:not-sr-only sm:mt-1.5 sm:block sm:text-sm sm:leading-tight sm:font-medium">{c.name}</span>
                        <span className="sr-only sm:not-sr-only sm:block sm:text-xs sm:tabular-nums sm:text-ink-soft">{c.code}</span>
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
                    <p className="meta text-ink-soft">
                      {brand.name} · {chosenHere.color.code}
                    </p>
                    <p className="font-display mt-2 text-4xl leading-none font-[420] tracking-[-0.01em]">{chosenHere.color.name}</p>
                  </>
                ) : (
                  <>
                    <p className="meta text-ink-soft">Nenhuma cor escolhida</p>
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
                  className="btn btn-primary btn-lg mt-6 w-full"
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
    </Sheet>
  )
}
