import { useState } from 'react'
import { Carousel3D } from './Carousel3D'
import { ColorDialog } from './ColorDialog'

export function BrandsSection() {
  const [open, setOpen] = useState(false)
  return (
    <section
      id="marcas"
      aria-labelledby="marcas-title"
      className="after-hero relative z-10 rounded-t-[2rem] bg-wall pb-20 before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:-z-10 before:h-24 before:rounded-t-[inherit] before:shadow-[0_-40px_80px_-30px_rgba(0,0,0,0.55)] md:rounded-t-[3rem] md:pb-28"
    >
      <div className="mx-auto max-w-7xl px-5 pt-16 sm:px-8 md:pt-24">
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-ink-soft">Marcas</p>
        <div className="mt-3 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <h2 id="marcas-title" className="font-display max-w-[16ch] text-4xl leading-[1] font-[420] tracking-[-0.02em] text-balance sm:text-5xl md:text-6xl">
            Escolha a marca. Depois, a cor.
          </h2>
          <p className="max-w-[40ch] text-ink-soft">
            Gire as latas com o dedo ou o mouse. Toque numa lata para abrir a cartela da marca e ver o rolo passar a cor na parede.
          </p>
        </div>
      </div>
      <Carousel3D onOpen={() => setOpen(true)} />
      <ColorDialog open={open} onClose={() => setOpen(false)} />
    </section>
  )
}
