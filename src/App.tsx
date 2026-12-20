import { useEffect } from 'react'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { BrandsSection } from './components/BrandsSection'
import { Products } from './components/Products'
import { Calculator } from './components/Calculator'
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
        <Products />
        <Calculator />
        <Services />
        <Faq />
      </main>
      <Footer />
      <CartDrawer />
    </>
  )
}
