import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { prefersReducedMotion, useReducedMotion } from '../hooks/useReducedMotion'

gsap.registerPlugin(ScrollTrigger)

/** velocidade do giro automático (rad/s) */
const SPIN = 0.16

export interface CarouselLabels {
  /** nome do grupo (ex.: "Marcas") */
  group: string
  prev: string
  next: string
  /** rótulo da fileira de nomes (ex.: "Escolher marca pelo nome") */
  chips: string
  /** frase do aviso para leitor de tela (ex.: "Marca escolhida") */
  chosen: string
  /** texto do botão principal (ex.: "Ver cores da Suvinil") */
  open: (name: string) => string
  /** rótulo de cada item (ex.: "Suvinil: ver cores") */
  item: (name: string) => string
}

/**
 * Carrossel em anel 3D: os itens giram em volta de um eixo vertical,
 * os do fundo ficam menores, mais altos e mais escuros; o da frente é o escolhido.
 * Serve para latas, embalagens de impermeabilizante e ferramentas.
 */
export function Carousel3D<T extends { id: string; name: string }>({
  items,
  index,
  onIndex,
  onOpen,
  renderItem,
  swatch,
  labels,
  itemClassName = 'w-[160px] sm:w-[220px] md:w-[300px]',
  stageClassName = 'h-[360px] sm:h-[460px] md:h-[560px]',
}: {
  items: T[]
  index: number
  onIndex: (i: number) => void
  onOpen: () => void
  renderItem: (item: T) => ReactNode
  /** cor do quadradinho em cada nome da fileira */
  swatch?: (item: T) => string
  labels: CarouselLabels
  itemClassName?: string
  stageClassName?: string
}) {
  const N = items.length
  const STEP = (Math.PI * 2) / N
  const wrapIndex = useCallback((i: number) => ((i % N) + N) % N, [N])
  const reduced = useReducedMotion()
  const stageRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([])
  const shadowRefs = useRef<Array<HTMLSpanElement | null>>([])

  // estado da animação fora do React (60 fps sem re-render)
  const anim = useRef({ rot: index * STEP, intro: 0, spinning: true, hover: false, visible: false, dragging: false })
  const tween = useRef<gsap.core.Tween | null>(null)
  // quanto cada lata está "pulando" para frente (0 parada, 1 no alto)
  const hops = useRef(items.map(() => ({ v: 0 })))
  const [spinning, setSpinning] = useState(true)
  const [front, setFront] = useState(index)

  const render = useCallback(() => {
    const stage = stageRef.current
    if (!stage) return
    const W = stage.clientWidth
    const H = stage.clientHeight
    const mobile = W < 640
    const a = anim.current
    const intro = a.intro
    const R = Math.min(W * (mobile ? 0.36 : 0.26), 420) * (0.25 + 0.75 * intro)
    const lift = H * (mobile ? 0.2 : 0.27)
    let best = 0
    let bestC = -2
    for (let i = 0; i < N; i++) {
      const el = itemRefs.current[i]
      const sh = shadowRefs.current[i]
      if (!el || !sh) continue
      const th = i * STEP - a.rot + (1 - intro) * Math.PI * 0.9
      const s = Math.sin(th)
      const c = Math.cos(th)
      const t = (c + 1) / 2 // 1 frente, 0 fundo
      const h = hops.current[i].v
      const scale = (0.42 + 0.58 * t ** 1.4) * (0.6 + 0.4 * intro) * (1 + 0.1 * h)
      const x = s * R
      const y = -(1 - t) * lift - h * (mobile ? 18 : 34) * (0.5 + 0.5 * t)
      // a lata vira levemente conforme anda no anel: dá a sensação de volume
      const turn = -s * 28
      // ao pular, a lata se inclina para frente (em direção a quem olha)
      el.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), ${y.toFixed(1)}px, 0) scale(${scale.toFixed(4)}) rotateY(${(turn * (1 - 0.6 * h)).toFixed(2)}deg) rotateX(${(-9 * h).toFixed(2)}deg)`
      el.style.zIndex = String(Math.round(t * 100) + (h > 0.05 ? 1 : 0))
      el.style.filter = `brightness(${(0.8 + 0.2 * t + 0.06 * h).toFixed(3)}) saturate(${(0.75 + 0.25 * t + 0.1 * h).toFixed(3)})`
      el.style.opacity = String(Math.min(1, intro * 1.6))
      // a sombra fica no chão e encolhe enquanto a lata está no ar
      const shY = -(1 - t) * lift
      sh.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), ${shY.toFixed(1)}px, 0) scale(${(scale * 1.05 * (1 - 0.25 * h)).toFixed(4)}, ${(scale * 0.8 * (1 - 0.25 * h)).toFixed(4)})`
      sh.style.opacity = String((0.35 + 0.65 * t) * intro * (1 - 0.45 * h))
      sh.style.zIndex = String(Math.round(t * 100) - 1)
      if (c > bestC) {
        bestC = c
        best = i
      }
    }
    setFront((f) => (f === best ? f : best))
  }, [N, STEP])

  // laço: giro automático + desenho
  useEffect(() => {
    const a = anim.current
    if (reduced) a.spinning = false
    const tick = (_t: number, dt: number) => {
      // fora da tela não desenha: são três carrosséis na página
      if (!a.visible) return
      if (a.spinning && !a.hover && !a.dragging && !tween.current?.isActive()) {
        a.rot += SPIN * (dt / 1000)
      }
      render()
    }
    gsap.ticker.add(tick)
    const ro = new ResizeObserver(render)
    if (stageRef.current) ro.observe(stageRef.current)
    return () => {
      gsap.ticker.remove(tick)
      ro.disconnect()
    }
  }, [render, reduced])

  // entrada: as latas se abrem em anel quando a seção aparece
  useEffect(() => {
    const a = anim.current
    const stage = stageRef.current!
    const io = new IntersectionObserver(([e]) => (a.visible = e.isIntersecting), { threshold: 0.1 })
    io.observe(stage)
    if (prefersReducedMotion()) {
      a.intro = 1
      return () => io.disconnect()
    }
    const st = ScrollTrigger.create({
      trigger: stage,
      start: 'top 85%',
      once: true,
      onEnter: () => gsap.to(a, { intro: 1, duration: 1.8, ease: 'expo.out' }),
    })
    return () => {
      st.kill()
      io.disconnect()
    }
  }, [])

  /** gira até a marca i pelo caminho mais curto e a escolhe */
  const goTo = useCallback(
    (i: number, opts: { stop?: boolean } = {}) => {
      const a = anim.current
      const n = wrapIndex(i)
      // ângulo alvo mais próximo do atual
      let target = n * STEP
      target += Math.round((a.rot - target) / (Math.PI * 2)) * Math.PI * 2
      tween.current?.kill()
      tween.current = gsap.to(a, { rot: target, duration: prefersReducedMotion() ? 0 : 1.1, ease: 'power3.inOut', onUpdate: render })
      onIndex(n)
      if (opts.stop !== false) {
        a.spinning = false
        setSpinning(false)
      }
    },
    [onIndex, wrapIndex, STEP, render],
  )

  // se o item mudar por outro caminho (chips), a lata vem para frente
  const lastIndex = useRef(index)
  useEffect(() => {
    if (index !== lastIndex.current) {
      lastIndex.current = index
      const a = anim.current
      const cur = wrapIndex(Math.round(a.rot / STEP))
      if (cur !== index && !a.dragging) goTo(index)
    }
  }, [index, goTo, wrapIndex, STEP])

  // arrastar (mouse e dedo); a rolagem vertical da página continua livre
  const drag = useRef({ x: 0, rot: 0, moved: false, id: -1, lastX: 0, lastT: 0, v: 0 })
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return
    const d = drag.current
    d.x = d.lastX = e.clientX
    d.lastT = performance.now()
    d.rot = anim.current.rot
    d.moved = false
    d.v = 0
    d.id = e.pointerId
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current
    if (d.id !== e.pointerId) return
    const dx = e.clientX - d.x
    if (!d.moved && Math.abs(dx) > 6) {
      d.moved = true
      anim.current.dragging = true
      tween.current?.kill()
      stageRef.current?.setPointerCapture(e.pointerId)
    }
    if (!d.moved) return
    const W = stageRef.current!.clientWidth
    anim.current.rot = d.rot - (dx / W) * Math.PI * 1.4
    const now = performance.now()
    const dt = Math.max(1, now - d.lastT)
    d.v = d.v * 0.6 + (((e.clientX - d.lastX) / W) * Math.PI * 1.4 * 1000) / dt * 0.4
    d.lastX = e.clientX
    d.lastT = now
  }
  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current
    if (d.id !== e.pointerId) return
    d.id = -1
    if (!d.moved) return
    anim.current.dragging = false
    // inércia: projeta o giro e encaixa na lata mais próxima
    const fling = Math.max(-STEP * 1.5, Math.min(STEP * 1.5, -d.v * 0.25))
    const projected = anim.current.rot + fling
    goTo(Math.round(projected / STEP))
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    const k: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }
    if (e.key in k) {
      e.preventDefault()
      goTo(index + k[e.key])
      requestAnimationFrame(() => itemRefs.current[wrapIndex(index + k[e.key])]?.focus({ preventScroll: true }))
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault()
      const n = e.key === 'Home' ? 0 : N - 1
      goTo(n)
      requestAnimationFrame(() => itemRefs.current[n]?.focus({ preventScroll: true }))
    }
  }

  const hopIn = (i: number) => {
    if (prefersReducedMotion()) return
    gsap.to(hops.current[i], { v: 1, duration: 0.55, ease: 'back.out(3.2)', overwrite: true })
  }
  const hopOut = (i: number) => {
    gsap.to(hops.current[i], { v: 0, duration: 0.45, ease: 'power2.out', overwrite: true })
  }
  /** pulinho rápido (toque no celular, ou ao abrir pelo teclado) */
  const hopPulse = (i: number) => {
    if (prefersReducedMotion()) return
    gsap
      .timeline({ overwrite: true })
      .to(hops.current[i], { v: 1, duration: 0.22, ease: 'power2.out' })
      .to(hops.current[i], { v: 0, duration: 0.5, ease: 'bounce.out' })
  }
  const openCan = (i: number, e: React.MouseEvent) => {
    goTo(i)
    // mouse em cima já está pulando; no toque damos o pulinho
    if (hops.current[i].v < 0.5 || e.detail === 0) hopPulse(i)
    onOpen()
  }

  const toggleSpin = () => {
    const a = anim.current
    a.spinning = !a.spinning
    setSpinning(a.spinning)
  }

  return (
    <div className="relative mt-8 md:mt-10">
      <div
        ref={stageRef}
        role="radiogroup"
        aria-label={labels.group}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerEnter={(e) => e.pointerType === 'mouse' && (anim.current.hover = true)}
        onPointerLeave={() => (anim.current.hover = false)}
        onClickCapture={(e) => {
          if (drag.current.moved) {
            e.preventDefault()
            e.stopPropagation()
            drag.current.moved = false
          }
        }}
        className={`relative mx-auto max-w-7xl cursor-grab touch-pan-y select-none overflow-hidden active:cursor-grabbing ${stageClassName}`}
        style={{ perspective: '1400px' }}
      >
        {items.map((b, i) => (
          <span
            key={`s-${b.id}`}
            ref={(el) => {
              shadowRefs.current[i] = el
            }}
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[6%] left-1/2 h-6 w-[160px] rounded-[50%] bg-[radial-gradient(closest-side,rgba(0,0,0,0.28),transparent)] will-change-transform sm:w-[220px] md:bottom-[5%] md:h-8 md:w-[300px]"
          />
        ))}
        {items.map((b, i) => {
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
              aria-label={labels.item(b.name)}
              tabIndex={active ? 0 : -1}
              onClick={(e) => openCan(i, e)}
              onPointerEnter={(e) => e.pointerType === 'mouse' && hopIn(i)}
              onPointerLeave={() => hopOut(i)}
              onFocus={() => hopIn(i)}
              onBlur={() => hopOut(i)}
              aria-haspopup="dialog"
              draggable={false}
              className={`absolute bottom-[8%] left-1/2 origin-bottom cursor-pointer rounded-field will-change-transform [container-type:inline-size] [transform-style:preserve-3d] md:bottom-[7%] ${itemClassName}`}
            >
              {renderItem(b)}
            </button>
          )
        })}
      </div>

      <div className="mx-auto mt-2 flex max-w-7xl flex-wrap items-center justify-center gap-3 px-5 sm:px-8">
        <button
          type="button"
          onClick={() => goTo(index - 1)}
          aria-label={labels.prev}
          className="btn-icon"
        >
          <Arrow dir="left" />
        </button>
        {!reduced && (
          <button
            type="button"
            onClick={toggleSpin}
            aria-pressed={!spinning}
            className="btn btn-secondary px-5 font-normal"
          >
            {spinning ? (
              <>
                <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
                  <path d="M8 5v14M16 5v14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                </svg>
                Pausar giro
              </>
            ) : (
              <>
                <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
                  <path d="M8 5l11 7-11 7z" fill="currentColor" />
                </svg>
                Girar
              </>
            )}
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            hopPulse(index)
            onOpen()
          }}
          aria-haspopup="dialog"
          className="btn btn-primary order-first w-full sm:order-none sm:w-auto"
        >
          {labels.open(items[index].name)}
        </button>
        <button
          type="button"
          onClick={() => goTo(index + 1)}
          aria-label={labels.next}
          className="btn-icon"
        >
          <Arrow dir="right" />
        </button>
      </div>

      {/* nomes: o escolhido fica preenchido de tinta */}
      <div role="group" aria-label={labels.chips} className="no-scrollbar mx-auto mt-6 flex max-w-7xl gap-2 overflow-x-auto px-5 pb-1 sm:flex-wrap sm:justify-center sm:px-8">
        {items.map((b, i) => {
          const on = i === index
          return (
            <button key={b.id} type="button" aria-pressed={on} onClick={() => goTo(i)} className={`chip shrink-0 ${on ? 'chip-on' : ''}`}>
              {swatch && (
                <span
                  aria-hidden="true"
                  className="size-3.5 shrink-0 rounded-tag ring-1 ring-inset ring-black/15"
                  style={{ backgroundColor: swatch(b) }}
                />
              )}
              {b.name}
            </button>
          )
        })}
      </div>
      <p className="sr-only" aria-live="polite">
        {labels.chosen}: {items[index].name}. Na frente: {items[front].name}.
      </p>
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
