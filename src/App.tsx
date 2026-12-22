import { useEffect } from 'react'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { BrandsSection } from './components/BrandsSection'
import { Calculator } from './components/Calculator'
import { CatalogSection } from './components/CatalogSection'
import { sealants, tools } from './data/catalog'
import { Faq, Footer, Services } from './components/Closing'
import { CartDrawer } from './components/CartDrawer'
import { useReducedMotion } from './hooks/useReducedMotion'
import { useStore } from './state/store'

gsap.registerPlugin(ScrollTrigger)

export default function App() {
  const reduced = useReducedMotion()
  const { lenis } = useStore()

  // Rolagem suave (Lenis) sincronizada com o GSAP. Desligada com "reduzir movimento".
  useEffect(() => {
    if (reduced) return
    const l = new Lenis({ lerp: 0.11, smoothWheel: true })
    lenis.current = l
    l.on('scroll', ScrollTrigger.update)
    const tick = (t: number) => l.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(tick)
      l.destroy()
      lenis.current = null
    }
  }, [reduced, lenis])

  // recalcula posições quando as fontes terminam de carregar
  useEffect(() => {
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
  }, [])

  return (
    <>
      <Header />
      <main id="topo">
        <Hero />
        <BrandsSection />
        <CatalogSection
          id="impermeabilizantes"
          kind="impermeabilizante"
          title="Impermeabilizantes: a água fica do lado de fora."
          lead="Laje, parede externa, banheiro, fundação e tijolo à vista. Toque numa embalagem para ver os tons e os tamanhos."
          items={sealants}
          labels={{
            group: 'Impermeabilizantes',
            prev: 'Impermeabilizante anterior',
            next: 'Próximo impermeabilizante',
            chips: 'Escolher impermeabilizante pelo nome',
            chosen: 'Impermeabilizante escolhido',
            open: (n) => `Ver tons: ${n.toLowerCase()}`,
            item: (n) => `${n}: ver tons`,
            dialogPrev: 'Impermeabilizante anterior',
            dialogNext: 'Próximo impermeabilizante',
            close: 'Fechar impermeabilizante',
          }}
        />
        <CatalogSection
          id="ferramentas"
          kind="ferramenta"
          coat="esmalte"
          title="Ferramentas para pintar e acabar."
          lead="Rolo, trincha, bandeja, fita e desempenadeira. A tinta nelas é a cor que você escolheu na cartela."
          items={tools}
          labels={{
            group: 'Ferramentas',
            prev: 'Ferramenta anterior',
            next: 'Próxima ferramenta',
            chips: 'Escolher ferramenta pelo nome',
            chosen: 'Ferramenta escolhida',
            open: (n) => `Ver medidas: ${n.toLowerCase()}`,
            item: (n) => `${n}: ver medidas`,
            dialogPrev: 'Ferramenta anterior',
            dialogNext: 'Próxima ferramenta',
            close: 'Fechar ferramenta',
          }}
        />
        <Calculator />
        <Services />
        <Faq />
      </main>
      <Footer />
      <CartDrawer />
    </>
  )
}
