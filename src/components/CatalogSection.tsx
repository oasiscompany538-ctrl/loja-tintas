import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import type { CatalogItem, Tone } from '../data/catalog'
import { isNearWall } from '../lib/color'
import { formatBRL, priceInfo } from '../lib/price'
import { prefersReducedMotion } from '../hooks/useReducedMotion'
import { useStore } from '../state/store'
import { Carousel3D, type CarouselLabels } from './Carousel3D'
import { Choice } from './Choice'
import { MaterialBoard } from './MaterialBoard'
import { SectionHead } from './SectionHead'
import { Tape } from './Tape'
import { Sheet } from './Sheet'
import { ToolArt } from './ToolArt'

type Kind = 'revestimento' | 'ferramenta'

/** Seção de carrossel para revestimentos e ferramentas, com a mini tela de opções. */
export function CatalogSection({
  id,
  kind,
  title,
  lead,
  items,
  labels,
  coat = 'cal',
}: {
  id: string
  kind: Kind
  title: string
  lead: string
  items: CatalogItem[]
  labels: CarouselLabels & { dialogPrev: string; dialogNext: string; close: string }
  /** a demão da parede desta seção */
  coat?: 'cal' | 'esmalte' 
}) {
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)
  // tom e opção escolhidos por item
  const [tone, setTone] = useState<Record<string, string>>({})
  const [option, setOption] = useState<Record<string, string>>({})
  const toneOf = (it: CatalogItem) => it.tones?.find((t) => t.id === tone[it.id]) ?? it.tones?.[0]
  const optionOf = (it: CatalogItem) => it.options.find((o) => o.id === option[it.id]) ?? it.options[0]

  const visual = (it: CatalogItem, size: 'ring' | 'thumb' | 'large') => {
    if (it.texture && it.tones) return <MaterialBoard item={it} tone={toneOf(it)!} className={size === 'thumb' ? 'h-12 w-auto' : 'w-full'} />
    return <ToolArt art={it.art!} className={size === 'thumb' ? 'h-12 w-12' : 'block h-auto w-full'} />
  }

  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`coat-${coat} relative pb-20 md:pb-28`}>
      <Tape />
      <SectionHead id={`${id}-title`} title={title}>
        {lead}
      </SectionHead>
      <Carousel3D
        items={items}
        index={index}
        onIndex={setIndex}
        onOpen={() => setOpen(true)}
        labels={labels}
        swatch={kind === 'revestimento' ? (it) => toneOf(it)!.hex : undefined}
        itemClassName={kind === 'revestimento' ? 'w-[140px] sm:w-[190px] md:w-[262px]' : 'w-[168px] sm:w-[220px] md:w-[300px]'}
        stageClassName="h-[330px] sm:h-[420px] md:h-[500px]"
        renderItem={(it) => (
          <span className="block">
            {visual(it, 'ring')}
            {/* etiqueta de papel com o nome, como no mostruário */}
            <span className="pointer-events-none mx-auto -mt-1 block w-fit max-w-full rounded-tag bg-paper px-[6cqw] py-[2.5cqw] text-center text-[7.5cqw] leading-tight font-semibold text-esmalte shadow-tag">
              {it.name}
            </span>
          </span>
        )}
      />
      <CatalogSheet
        open={open}
        onClose={() => setOpen(false)}
        kind={kind}
        item={items[index]}
        onPrev={() => setIndex((i) => (i - 1 + items.length) % items.length)}
        onNext={() => setIndex((i) => (i + 1) % items.length)}
        labels={labels}
        tone={toneOf(items[index])}
        option={optionOf(items[index])}
        onTone={(t) => setTone((m) => ({ ...m, [items[index].id]: t }))}
        onOption={(o) => setOption((m) => ({ ...m, [items[index].id]: o }))}
        visual={visual}
      />
    </section>
  )
}

function CatalogSheet({
  open,
  onClose,
  kind,
  item,
  onPrev,
  onNext,
  labels,
  tone,
  option,
  onTone,
  onOption,
  visual,
}: {
  open: boolean
  onClose: () => void
  kind: Kind
  item: CatalogItem
  onPrev: () => void
  onNext: () => void
  labels: { dialogPrev: string; dialogNext: string; close: string }
  tone: Tone | undefined
  option: CatalogItem['options'][number]
  onTone: (id: string) => void
  onOption: (id: string) => void
  visual: (it: CatalogItem, size: 'ring' | 'thumb' | 'large') => React.ReactNode
}) {
  const { add, openDrawer } = useStore()
  const [added, setAdded] = useState<string | null>(null)
  const tonesRef = useRef<HTMLDivElement>(null)
  const p = priceInfo(option.price)

  useEffect(() => {
    if (!open) setAdded(null)
  }, [open])
  useEffect(() => {
    setAdded(null)
  }, [item.id])
  useEffect(() => {
    if (!added) return
    const t = window.setTimeout(() => setAdded(null), 4000)
    return () => window.clearTimeout(t)
  }, [added])

  // os tons entram em cascata, como as cores da cartela
  useLayoutEffect(() => {
    if (!open || !tonesRef.current || prefersReducedMotion()) return
    const tw = gsap.fromTo(
      tonesRef.current.querySelectorAll('[data-swatch]'),
      { y: 14, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, ease: 'back.out(1.8)', stagger: 0.04, delay: 0.1, clearProps: 'transform,opacity' },
    )
    return () => {
      tw.kill()
    }
  }, [open, item.id])

  const onAdd = () => {
    add({
      key: `${kind}:${item.id}:${tone?.id ?? '-'}:${option.id}`,
      name: item.name,
      colorName: tone?.name,
      hex: tone?.hex ?? '#8a8a84', // aço (= --color-steel): dado salvo no pedido, precisa ser hex
      size: option.label,
      unitPrice: option.price,
    })
    setAdded(`${item.name}${tone ? ` ${tone.name.toLowerCase()}` : ''}, ${option.label.toLowerCase()}`)
  }

  const onTonesKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const btns = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('[role=radio]'))
    const cur = btns.findIndex((b) => b === document.activeElement)
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    if (cur < 0 || !step) return
    e.preventDefault()
    const next = btns[(cur + step + btns.length) % btns.length]
    next.focus()
    next.click()
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={item.name}
      thumb={visual(item, 'thumb')}
      onPrev={onPrev}
      onNext={onNext}
      prevLabel={labels.dialogPrev}
      nextLabel={labels.dialogNext}
      closeLabel={labels.close}
    >
      <div className="grid gap-8 md:grid-cols-12">
        <div className="md:col-span-7">
          <div className={`grid place-items-center rounded-card px-6 py-8 ${kind === 'revestimento' ? 'bg-wall-deep' : 'bg-wall-deep/70'}`}>
            <div className={kind === 'revestimento' ? 'w-[min(62%,300px)]' : 'w-[min(70%,320px)]'}>{visual(item, 'large')}</div>
          </div>

          {item.tones && tone && (
            <div className="mt-5">
              <p className="meta" id={`tons-${item.id}`}>
                Tom: <span className="font-normal text-ink-soft">{tone.name}</span>
              </p>
              <div
                ref={tonesRef}
                role="radiogroup"
                aria-labelledby={`tons-${item.id}`}
                onKeyDown={onTonesKey}
                className="mt-3 grid grid-cols-5 gap-2 sm:gap-2.5"
              >
                {item.tones.map((t) => {
                  const on = t.id === tone.id
                  return (
                    <button
                      key={t.id}
                      data-swatch
                      type="button"
                      role="radio"
                      aria-checked={on}
                      aria-label={t.name}
                      tabIndex={on ? 0 : -1}
                      onClick={() => onTone(t.id)}
                      className="group min-h-11 text-left"
                    >
                      <span
                        className={`block overflow-hidden rounded-field transition-[transform,box-shadow] duration-quick group-hover:-translate-y-1 group-hover:shadow-lift ${
                          isNearWall(t.hex) ? 'ring-1 ring-line' : ''
                        } ${on ? 'ring-2 ring-ink ring-offset-2 ring-offset-wall' : ''}`}
                      >
                        <MaterialBoard item={item} tone={t} className="aspect-square rounded-none" />
                      </span>
                      <span className="mt-1.5 hidden text-sm leading-tight sm:block">{t.name}</span>
                    </button>
                  )
                })}
              </div>
              <p className="mt-3 text-xs text-ink-soft">Tons ilustrativos: a cor real muda com a tela, a luz e a aplicação.</p>
            </div>
          )}
        </div>

        <div className="md:col-span-5" aria-live="polite">
          <p className="max-w-[42ch] text-lg leading-snug text-pretty">{item.note}</p>

          <fieldset className="mt-7">
            <legend className="text-sm font-medium">{item.optionLabel}</legend>
            <div className={`mt-3 grid gap-2 ${item.options.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
              {item.options.map((o) => (
                <Choice key={o.id} name={`opcao-${item.id}`} checked={o.id === option.id} onChange={() => onOption(o.id)} label={o.label} />
              ))}
            </div>
          </fieldset>

          <div className="mt-7 border-t border-line pt-5">
            <p className="text-sm text-ink-soft">
              {formatBRL(p.base)}, ou {p.installments}x de {formatBRL(p.installment)} sem juros
            </p>
            <p className="mt-1 text-3xl font-medium tracking-tight tabular-nums">
              {formatBRL(p.pix)} <span className="text-base font-normal text-ink-soft">no PIX</span>
            </p>
            <p className="mt-1 text-xs text-ink-soft">Valores ilustrativos.</p>
          </div>

          <button type="button" onClick={onAdd} className="btn btn-primary btn-lg mt-6 w-full">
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
