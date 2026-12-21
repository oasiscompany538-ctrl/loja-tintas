import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { useStore } from '../state/store'
import { config } from '../data/config'

const BASE = import.meta.env.BASE_URL
/**
 * Vídeo da tinta a 60 quadros por segundo (interpolado do original de 24 e ampliado 2x).
 * depth: até onde os escorridos chegam no último quadro (fração da altura do vídeo).
 */
const DESKTOP = { name: 'tinta-desktop', depth: 0.87 }
const MOBILE = { name: 'tinta-mobile', depth: 0.87 }
/** onde a tinta para, em fração da altura da tela */
const STOP = 0.5
/** achata um pouco o vídeo na vertical: a faixa de tinta fica no topo e os escorridos param antes do título */
const SQUASH = 0.8

export function Hero() {
  const reduced = useReducedMotion()
  const { scrollTo } = useStore()
  const wrapRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const stripRef = useRef<HTMLCanvasElement>(null)
  const titleRef = useRef<HTMLDivElement>(null)
  const actionsRef = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (reduced) return
    const stage = stageRef.current!
    const video = videoRef.current!
    const strip = stripRef.current!
    const mobile = window.matchMedia('(max-width: 767px), (orientation: portrait) and (max-width: 1024px)').matches
    const set = mobile ? MOBILE : DESKTOP
    // H.264 onde houver (Safari, Chrome, Edge); VP9 nos outros
    const mp4 = video.canPlayType('video/mp4; codecs="avc1.640033"') !== ''
    video.src = `${BASE}media/${set.name}.${mp4 ? 'mp4' : 'webm'}`
    let cancelled = false

    // posiciona o vídeo: cobre a largura, sobe para os escorridos pararem em STOP
    const layout = () => {
      const vw = video.videoWidth
      const vh = video.videoHeight
      if (!vw) return
      const cw = stage.clientWidth
      const ch = stage.clientHeight
      const sc = Math.max(cw / vw, ch / vh)
      const dw = vw * sc
      const dh = vh * sc * SQUASH
      const dx = (cw - dw) / 2
      const dy = Math.min(0, STOP * ch - set.depth * dh)
      Object.assign(video.style, { left: `${dx}px`, top: `${dy}px`, width: `${dw}px`, height: `${dh}px` })
      // abaixo do vídeo: a última faixa dele esticada, então a parede continua sem emenda
      const below = Math.max(0, ch - (dy + dh))
      Object.assign(strip.style, { left: `${dx}px`, top: `${dy + dh - 1}px`, width: `${dw}px`, height: `${below + 2}px` })
    }

    const paintStrip = () => {
      const vw = video.videoWidth
      const vh = video.videoHeight
      if (!vw) return
      strip.width = vw
      strip.height = 2
      strip.getContext('2d')!.drawImage(video, 0, vh - 2, vw, 2, 0, 0, vw, 2)
    }

    const title = titleRef.current!
    const actions = actionsRef.current!
    // o texto entra já; a tinta escorre sozinha assim que o vídeo chega
    const intro = gsap.timeline()
    intro.fromTo(title, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out' }, 0.2)
    intro.fromTo(actions, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1, ease: 'expo.out' }, 0.45)

    const onMeta = () => layout()
    const onData = () => {
      if (cancelled) return
      layout()
      paintStrip()
      setReady(true)
    }
    // se o navegador não deixar tocar sozinho (modo de economia), mostra a tinta já escorrida
    const showEnd = () => {
      const go = () => (video.currentTime = Math.max(0, video.duration - 0.05))
      if (video.readyState >= 1) go()
      else video.addEventListener('loadedmetadata', go, { once: true })
    }
    let started = false
    const start = () => {
      if (cancelled || started) return
      started = true
      video.play().catch(showEnd)
    }
    video.addEventListener('loadedmetadata', onMeta)
    video.addEventListener('loadeddata', onData)
    video.addEventListener('ended', paintStrip)
    video.addEventListener('canplaythrough', start, { once: true })
    // espera o vídeo carregar inteiro, no máximo 2,5 s
    const timer = window.setTimeout(start, 2500)
    video.load()

    const ro = new ResizeObserver(layout)
    ro.observe(stage)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
      video.removeEventListener('loadedmetadata', onMeta)
      video.removeEventListener('loadeddata', onData)
      video.removeEventListener('ended', paintStrip)
      video.removeEventListener('canplaythrough', start)
      video.pause()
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
          <div
            ref={stageRef}
            aria-hidden="true"
            className={`absolute inset-0 transition-opacity duration-base ${ready ? 'opacity-100' : 'opacity-0'}`}
          >
            <canvas ref={stripRef} className="absolute" />
            <video
              ref={videoRef}
              muted
              playsInline
              preload="auto"
              disablePictureInPicture
              disableRemotePlayback
              className="absolute max-w-none object-fill"
            />
          </div>
        )}

        <div className="absolute inset-x-0 bottom-0 top-[56%] mx-auto flex max-w-7xl flex-col items-center justify-between px-5 text-center pb-[max(3.5rem,env(safe-area-inset-bottom))] pt-4 sm:px-8 md:top-[53%] md:pb-14">
          <div ref={titleRef} className="flex flex-col items-center will-change-transform">
            <img
              src={`${BASE}media/logo/legacy-tintas.svg`}
              alt={`${config.storeName}: ${config.tagline}`}
              width={1106}
              height={274}
              className="mb-4 h-auto w-[190px] sm:w-[260px] md:mb-4 md:w-[270px]"
            />
            <h1
              id="hero-title"
              className="font-display mx-auto max-w-[14ch] text-[2.6rem] leading-[0.95] font-[420] tracking-[-0.02em] text-balance text-ink sm:text-6xl md:max-w-[18ch] md:text-7xl lg:text-[4.75rem]"
            >
              A cor certa já na primeira demão.
            </h1>
          </div>

          <div ref={actionsRef} className="flex flex-col items-center gap-5 will-change-transform">
            <p className="max-w-[38ch] text-[0.95rem] leading-snug text-ink-soft sm:text-base">
              Seis marcas, cartelas completas e o pedido fechado pelo WhatsApp, sem cadastro.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <a
                href="#marcas"
                onClick={(e) => go(e, '#marcas')}
                className="btn btn-primary"
              >
                Escolher a cor
              </a>
              <a
                href="#calculadora"
                onClick={(e) => go(e, '#calculadora')}
                className="btn btn-secondary bg-wall"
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
