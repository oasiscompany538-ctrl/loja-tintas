import { useCallback, useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { brands } from '../data/brands'
import { prefersReducedMotion, useReducedMotion } from '../hooks/useReducedMotion'
import { useStore } from '../state/store'

gsap.registerPlugin(ScrollTrigger)

const N = brands.length
const STEP = (Math.PI * 2) / N
const BASE = import.meta.env.BASE_URL
/** velocidade do giro automático (rad/s) */
const SPIN = 0.16

const wrapIndex = (i: number) => ((i % N) + N) % N

/**
 * Carrossel de latas em anel 3D: as latas giram em volta de um eixo vertical,
 * as do fundo ficam menores, mais altas e mais escuras; a da frente é a escolhida.
 */
export function Carousel3D({ onOpen }: { onOpen: () => void }) {
  const { selection, select } = useStore()
  const reduced = useReducedMotion()
  const stageRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([])
  const shadowRefs = useRef<Array<HTMLSpanElement | null>>([])
  const index = brands.findIndex((b) => b.id === selection.brandId)

  // estado da animação fora do React (60 fps sem re-render)
  const anim = useRef({ rot: index * STEP, intro: 0, spinning: true, hover: false, visible: false, dragging: false })
  const tween = useRef<gsap.core.Tween | null>(null)
  // quanto cada lata está "pulando" para frente (0 parada, 1 no alto)
  const hops = useRef(brands.map(() => ({ v: 0 })))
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
  }, [])

  // laço: giro automático + desenho
  useEffect(() => {
    const a = anim.current
    if (reduced) a.spinning = false
    const tick = (_t: number, dt: number) => {
      if (a.spinning && !a.hover && a.visible && !a.dragging && !tween.current?.isActive()) {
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
      tween.current = gsap.to(a, { rot: target, duration: prefersReducedMotion() ? 0 : 1.1, ease: 'power3.inOut' })
      select({ brandId: brands[n].id })
      if (opts.stop !== false) {
        a.spinning = false
        setSpinning(false)
      }
    },
    [select],
  )

  // se a marca mudar por outro caminho (chips), a lata vem para frente
  const lastIndex = useRef(index)
  useEffect(() => {
    if (index !== lastIndex.current) {
      lastIndex.current = index
      const a = anim.current
      const cur = wrapIndex(Math.round(a.rot / STEP))
      if (cur !== index && !a.dragging) goTo(index)
    }
  }, [index, goTo])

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
        aria-label="Marcas"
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
        className="relative mx-auto h-[360px] max-w-7xl cursor-grab touch-pan-y select-none overflow-hidden active:cursor-grabbing sm:h-[460px] md:h-[560px]"
        style={{ perspective: '1400px' }}
      >
        {brands.map((b, i) => (
          <span
            key={`s-${b.id}`}
            ref={(el) => {
              shadowRefs.current[i] = el
            }}
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[6%] left-1/2 h-6 w-[160px] rounded-[50%] bg-[radial-gradient(closest-side,rgba(0,0,0,0.28),transparent)] will-change-transform sm:w-[220px] md:bottom-[5%] md:h-8 md:w-[300px]"
          />
        ))}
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
              aria-label={`${b.name}: ver cores`}
              tabIndex={active ? 0 : -1}
              onClick={(e) => openCan(i, e)}
              onPointerEnter={(e) => e.pointerType === 'mouse' && hopIn(i)}
              onPointerLeave={() => hopOut(i)}
              onFocus={() => hopIn(i)}
              onBlur={() => hopOut(i)}
              aria-haspopup="dialog"
              draggable={false}
              className="absolute bottom-[8%] left-1/2 w-[160px] origin-bottom cursor-pointer rounded-3xl will-change-transform [container-type:inline-size] [transform-style:preserve-3d] sm:w-[220px] md:bottom-[7%] md:w-[300px]"
            >
              <img
                src={`${BASE}media/latas/lata-${b.id}.webp`}
                alt=""
                width={620}
                height={701}
                draggable={false}
                loading="lazy"
                decoding="async"
                className="pointer-events-none block h-auto w-full"
              />
              {/* rótulo em texto sobre a área branca da lata */}
              <span className="pointer-events-none absolute left-[15%] top-[47%] flex h-[38%] w-[70%] items-center justify-center px-[4%] text-center text-[10.5cqw] leading-[1.02] font-[650] tracking-[0.02em] text-ink uppercase [text-wrap:balance]">
                {b.name.replace('-', '-\u200b')}
              </span>
            </button>
          )
        })}
      </div>

      <div className="mx-auto mt-2 flex max-w-7xl flex-wrap items-center justify-center gap-3 px-5 sm:px-8">
        <button
          type="button"
          onClick={() => goTo(index - 1)}
          aria-label="Marca anterior"
          className="grid size-12 place-items-center rounded-full border border-ink/25 hover:border-ink/70"
        >
          <Arrow dir="left" />
        </button>
        {!reduced && (
          <button
            type="button"
            onClick={toggleSpin}
            aria-pressed={!spinning}
            className="inline-flex min-h-12 items-center gap-2 rounded-full border border-ink/25 px-5 text-sm hover:border-ink/70"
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
          className="order-first inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-ink/80 bg-accent px-6 text-sm font-medium text-accent-ink transition-[background-color,color] duration-700 sm:order-none sm:w-auto"
        >
          Ver cores da {brands[index].name}
        </button>
        <button
          type="button"
          onClick={() => goTo(index + 1)}
          aria-label="Próxima marca"
          className="grid size-12 place-items-center rounded-full border border-ink/25 hover:border-ink/70"
        >
          <Arrow dir="right" />
        </button>
      </div>

      {/* nomes das marcas: a escolhida fica com a cor de destaque */}
      <div role="group" aria-label="Escolher marca pelo nome" className="no-scrollbar mx-auto mt-6 flex max-w-7xl gap-2 overflow-x-auto px-5 pb-1 sm:flex-wrap sm:justify-center sm:px-8">
        {brands.map((b, i) => {
          const on = i === index
          return (
            <button
              key={b.id}
              type="button"
              aria-pressed={on}
              onClick={() => goTo(i)}
              className={`min-h-11 shrink-0 rounded-full border px-4 text-sm uppercase tracking-[0.06em] transition-[background-color,color,border-color] duration-500 ${
                on ? 'border-ink/80 bg-accent text-accent-ink' : 'border-ink/20 hover:border-ink/60'
              }`}
            >
              {b.name}
            </button>
          )
        })}
      </div>
      <p className="sr-only" aria-live="polite">
        Marca escolhida: {brands[index].name}. Na frente: {brands[front].name}.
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
