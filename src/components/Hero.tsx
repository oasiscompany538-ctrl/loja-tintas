import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { useStore } from '../state/store'
import { config } from '../data/config'

gsap.registerPlugin(ScrollTrigger)

const BASE = import.meta.env.BASE_URL
const DESKTOP = { dir: `${BASE}frames/desktop`, count: 120 }
const MOBILE = { dir: `${BASE}frames/mobile`, count: 60 }

const clamp01 = (v: number) => Math.max(0, Math.min(1, v))
/** Mapeia p de [a,b] para [0,1]. */
const range = (p: number, a: number, b: number) => clamp01((p - a) / (b - a))

export function Hero() {
  const reduced = useReducedMotion()
  const { scrollTo } = useStore()
  const wrapRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const titleRef = useRef<HTMLDivElement>(null)
  const actionsRef = useRef<HTMLDivElement>(null)
  const cueRef = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (reduced) return
    const canvas = canvasRef.current!
    const wrap = wrapRef.current!
    const ctx = canvas.getContext('2d', { alpha: false })!
    const mobile = window.matchMedia('(max-width: 767px), (orientation: portrait) and (max-width: 1024px)').matches
    const set = mobile ? MOBILE : DESKTOP
    const frames: Array<HTMLImageElement | null> = new Array(set.count).fill(null)
    let cancelled = false
    let current = -1
    let currentZoom = -1
    let progress = 0

    const src = (i: number) => `${set.dir}/f${String(i).padStart(3, '0')}.webp`

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      current = -1
      render()
    }

    const nearestLoaded = (i: number) => {
      for (let d = 0; d < set.count; d++) {
        if (frames[i - d]) return frames[i - d]
        if (frames[i + d]) return frames[i + d]
      }
      return null
    }

    function render() {
      const idx = Math.round(progress * (set.count - 1))
      // No fim, um zoom leve ancorado no topo esconde a faixa de parede que o vídeo deixa embaixo.
      const zoomT = range(progress, 0.72, 1)
      const zoom = 1 + 0.3 * zoomT * zoomT
      if (idx === current && Math.abs(zoom - currentZoom) < 0.001) return
      const img = nearestLoaded(idx)
      if (!img) return
      if (frames[idx]) current = idx
      currentZoom = zoom
      const cw = canvas.width
      const ch = canvas.height
      const s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight) * zoom
      const dw = img.naturalWidth * s
      const dh = img.naturalHeight * s
      const dx = (cw - dw) / 2
      const dy = ((ch - dh) / 2) * (1 - zoomT)
      ctx.drawImage(img, dx, dy, dw, dh)
    }

    // Carrega o primeiro quadro antes, depois o resto em paralelo, com limite.
    const load = (i: number) =>
      new Promise<void>((resolve) => {
        const img = new Image()
        img.decoding = 'async'
        img.src = src(i)
        img.onload = () => {
          ;(img.decode ? img.decode() : Promise.resolve())
            .catch(() => {})
            .finally(() => {
              if (cancelled) return resolve()
              frames[i] = img
              if (i === 0) setReady(true)
              render()
              resolve()
            })
        }
        img.onerror = () => resolve()
      })

    ;(async () => {
      await load(0)
      const queue = Array.from({ length: set.count - 1 }, (_, k) => k + 1)
      // ordem intercalada: quadros espalhados chegam cedo, o scroll fica utilizável rápido
      queue.sort((a, b) => (a % 8) - (b % 8) || a - b)
      const workers = Array.from({ length: 6 }, async () => {
        while (queue.length && !cancelled) await load(queue.shift()!)
      })
      await Promise.all(workers)
    })()

    const title = titleRef.current!
    const actions = actionsRef.current!
    const cue = cueRef.current!

    const st = ScrollTrigger.create({
      trigger: wrap,
      start: 'top top',
      // a animação termina quando a próxima seção começa a subir (ela sobe no último 100svh)
      end: () => `+=${Math.max(1, wrap.offsetHeight - window.innerHeight * 2)}`,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        progress = self.progress
        render()
        // A tinta passa de 62% da altura por volta de 15% do scroll: o texto some antes.
        const t = range(progress, 0.03, 0.13)
        title.style.opacity = String(1 - t)
        title.style.transform = `translate3d(0, ${t * -24}px, 0)`
        const a = range(progress, 0.09, 0.2)
        actions.style.opacity = String(1 - a)
        actions.style.transform = `translate3d(0, ${a * -16}px, 0)`
        actions.style.visibility = a >= 1 ? 'hidden' : 'visible'
        cue.style.opacity = String(1 - range(progress, 0, 0.05))
      },
    })

    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    resize()

    return () => {
      cancelled = true
      st.kill()
      ro.disconnect()
    }
  }, [reduced])

  const go = (e: React.MouseEvent<HTMLAnchorElement>, target: string) => {
    e.preventDefault()
    scrollTo(target)
  }

  return (
    <section ref={wrapRef} className="hero-wrap relative" aria-labelledby="hero-title">
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-wall">
        <picture>
          <source media="(max-width: 767px)" srcSet={`${BASE}media/hero-mobile.webp`} />
          <img
            src={`${BASE}media/hero.webp`}
            alt=""
            aria-hidden="true"
            fetchPriority="high"
            className="absolute inset-0 h-full w-full object-cover"
          />
        </picture>
        {!reduced && (
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${ready ? 'opacity-100' : 'opacity-0'}`}
          />
        )}

        <div className="absolute inset-x-0 bottom-0 top-[56%] mx-auto flex max-w-7xl flex-col justify-between px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4 sm:px-8 md:top-[58%] md:pb-10">
          <div ref={titleRef} className="will-change-transform">
            <p className="mb-3 text-[0.7rem] font-medium uppercase tracking-[0.22em] text-ink-soft sm:text-xs">
              {config.storeName} · {config.tagline}
            </p>
            <h1
              id="hero-title"
              className="font-display max-w-[14ch] text-[2.6rem] leading-[0.95] font-[420] tracking-[-0.02em] text-balance text-ink sm:text-6xl md:max-w-[18ch] md:text-7xl lg:text-[5.5rem]"
            >
              A cor certa já na primeira demão.
            </h1>
          </div>

          <div ref={actionsRef} className="flex flex-col gap-4 will-change-transform sm:flex-row sm:items-end sm:justify-between">
            <p className="max-w-[38ch] text-[0.95rem] leading-snug text-ink-soft sm:text-base">
              Seis marcas, cartelas completas e o pedido fechado pelo WhatsApp, sem cadastro.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href="#marcas"
                onClick={(e) => go(e, '#marcas')}
                className="inline-flex min-h-12 items-center rounded-full border border-ink/80 bg-accent px-6 text-[0.95rem] font-medium text-accent-ink transition-[background-color,color] duration-700"
              >
                Escolher a cor
              </a>
              <a
                href="#produtos"
                onClick={(e) => go(e, '#produtos')}
                className="inline-flex min-h-12 items-center rounded-full border border-ink/25 bg-wall px-6 text-[0.95rem] font-medium text-ink hover:border-ink/60"
              >
                Ver produtos
              </a>
            </div>
          </div>
        </div>

        {!reduced && (
          <div
            ref={cueRef}
            aria-hidden="true"
            className="pointer-events-none absolute right-5 top-[56%] hidden items-center gap-2 text-[0.7rem] uppercase tracking-[0.2em] text-ink-soft md:right-8 md:top-[58%] md:flex"
          >
            <span className="inline-block h-8 w-px origin-top animate-pulse bg-ink/40" />
            Role para pintar
          </div>
        )}
      </div>
    </section>
  )
}
