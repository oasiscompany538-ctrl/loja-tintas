import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { useStore } from '../state/store'
import { config } from '../data/config'

const BASE = import.meta.env.BASE_URL
/**
 * end: quadro em que a tinta para. depth: até onde os escorridos chegam nesse quadro (fração da altura).
 * A imagem sobe e é achatada (SQUASH) para os escorridos pararem logo acima do título.
 */
const DESKTOP = { dir: `${BASE}frames/desktop`, end: 80, depth: 0.87 }
const MOBILE = { dir: `${BASE}frames/mobile`, end: 80, depth: 0.87 }
/** onde a tinta para, em fração da altura da tela */
const STOP = 0.5
/** achata um pouco a imagem na vertical: a faixa de tinta fica no topo e os escorridos param antes do título */
const SQUASH = 0.8

export function Hero() {
  const reduced = useReducedMotion()
  const { scrollTo } = useStore()
  const wrapRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const titleRef = useRef<HTMLDivElement>(null)
  const actionsRef = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (reduced) return
    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d', { alpha: false })!
    ctx.imageSmoothingQuality = 'high'
    const mobile = window.matchMedia('(max-width: 767px), (orientation: portrait) and (max-width: 1024px)').matches
    const set = mobile ? MOBILE : DESKTOP
    const frames: Array<HTMLImageElement | null> = new Array(set.end + 1).fill(null)
    let cancelled = false
    let current = -1
    const play = { f: 0 }

    const src = (i: number) => `${set.dir}/f${String(i).padStart(3, '0')}.webp`

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.imageSmoothingQuality = 'high'
      current = -1
      render()
    }

    const nearestLoaded = (i: number) => {
      for (let d = 0; d <= set.end; d++) {
        if (frames[i - d]) return frames[i - d]
        if (frames[i + d]) return frames[i + d]
      }
      return null
    }

    function render() {
      const idx = Math.round(play.f)
      if (idx === current) return
      const img = nearestLoaded(idx)
      if (!img) return
      if (frames[idx]) current = idx
      const cw = canvas.width
      const ch = canvas.height
      const sc = Math.max(cw / img.naturalWidth, ch / img.naturalHeight)
      const dw = img.naturalWidth * sc
      const dh = img.naturalHeight * sc * SQUASH
      const dx = (cw - dw) / 2
      // sobe a imagem para os escorridos pararem em STOP; o topo continua coberto de tinta
      const dy = Math.min(0, STOP * ch - set.depth * dh)
      ctx.drawImage(img, dx, dy, dw, dh)
      // abaixo da imagem: estica a última faixa dela, então a parede continua sem emenda
      const below = ch - (dy + dh)
      if (below > 0) ctx.drawImage(img, 0, img.naturalHeight - 2, img.naturalWidth, 2, dx, dy + dh - 1, dw, below + 1)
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

    const title = titleRef.current!
    const actions = actionsRef.current!
    let tl: gsap.core.Timeline | null = null

    // o texto entra já; a tinta escorre sozinha assim que os quadros chegam
    const intro = gsap.timeline()
    intro.fromTo(title, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out' }, 0.2)
    intro.fromTo(actions, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1, ease: 'expo.out' }, 0.45)
    const start = () => {
      if (cancelled) return
      tl = gsap.timeline()
      tl.to(play, { f: set.end, duration: 3.4, ease: 'power2.out', onUpdate: render })
    }

    ;(async () => {
      await load(0)
      const rest = Array.from({ length: set.end }, (_, k) => k + 1)
      const workers = Array.from({ length: 6 }, async () => {
        while (rest.length && !cancelled) await load(rest.shift()!)
      })
      // espera no máximo 1,5 s pelos quadros; os que faltarem usam o vizinho carregado
      await Promise.race([Promise.all(workers), new Promise((r) => setTimeout(r, 1500))])
      start()
    })()

    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    resize()

    return () => {
      cancelled = true
      tl?.kill()
      intro.kill()
      gsap.set([title, actions], { clearProps: 'opacity,transform' })
      ro.disconnect()
    }
  }, [reduced])

  const go = (e: React.MouseEvent<HTMLAnchorElement>, target: string) => {
    e.preventDefault()
    scrollTo(target)
  }

  return (
    <section ref={wrapRef} className="hero-wrap relative" aria-labelledby="hero-title">
      <div className="relative h-[100svh] overflow-hidden bg-wall">
        {/* imagem parada só para quem pede menos movimento; os outros veem a tinta escorrer */}
        {reduced && (
          <picture>
            <source media="(max-width: 767px)" srcSet={`${BASE}media/hero-mobile.webp`} />
            <img
              src={`${BASE}media/hero.webp`}
              alt=""
              aria-hidden="true"
              fetchPriority="high"
              className="absolute inset-0 h-full w-full object-cover object-top"
            />
          </picture>
        )}
        {!reduced && (
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${ready ? 'opacity-100' : 'opacity-0'}`}
          />
        )}

        <div className="absolute inset-x-0 bottom-0 top-[56%] mx-auto flex max-w-7xl flex-col justify-between px-5 pb-[max(3.5rem,env(safe-area-inset-bottom))] pt-4 sm:px-8 md:top-[53%] md:pb-14">
          <div ref={titleRef} className="will-change-transform">
            <img
              src={`${BASE}media/logo/legacy-tintas.svg`}
              alt={`${config.storeName}: ${config.tagline}`}
              width={1106}
              height={274}
              className="mb-4 h-auto w-[190px] sm:w-[260px] md:mb-4 md:w-[270px]"
            />
            <h1
              id="hero-title"
              className="font-display max-w-[14ch] text-[2.6rem] leading-[0.95] font-[420] tracking-[-0.02em] text-balance text-ink sm:text-6xl md:max-w-[18ch] md:text-7xl lg:text-[4.75rem]"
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
                href="#calculadora"
                onClick={(e) => go(e, '#calculadora')}
                className="inline-flex min-h-12 items-center rounded-full border border-ink/25 bg-wall px-6 text-[0.95rem] font-medium text-ink hover:border-ink/60"
              >
                Calcular a tinta
              </a>
            </div>
          </div>
        </div>

      </div>
    </section>
  )
}
