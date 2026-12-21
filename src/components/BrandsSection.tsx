import { useState } from 'react'
import { brands } from '../data/brands'
import { useStore } from '../state/store'
import { Carousel3D } from './Carousel3D'
import { ColorDialog } from './ColorDialog'
import { SectionHead } from './SectionHead'
import { Tape } from './Tape'

const BASE = import.meta.env.BASE_URL

export function BrandsSection() {
  const [open, setOpen] = useState(false)
  const { selection, select } = useStore()
  const index = brands.findIndex((b) => b.id === selection.brandId)
  return (
    <section
      id="marcas"
      aria-labelledby="marcas-title"
      className="after-hero coat-esmalte relative z-10 pb-20 md:pb-28"
    >
      <Tape />
      <SectionHead id="marcas-title" title="Tintas: escolha a marca, depois a cor.">
        Gire as latas com o dedo ou o mouse. Toque numa lata para abrir a cartela da marca e ver o rolo passar a cor na parede.
      </SectionHead>
      <Carousel3D
        items={brands}
        index={index}
        onIndex={(i) => select({ brandId: brands[i].id })}
        onOpen={() => setOpen(true)}
        swatch={(b) => b.signature}
        labels={{
          group: 'Marcas',
          prev: 'Marca anterior',
          next: 'Próxima marca',
          chips: 'Escolher marca pelo nome',
          chosen: 'Marca escolhida',
          open: (n) => `Ver cores da ${n}`,
          item: (n) => `${n}: ver cores`,
        }}
        renderItem={(b) => (
          <>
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
            <span className="pointer-events-none absolute left-[15%] top-[47%] flex h-[38%] w-[70%] items-center justify-center px-[4%] text-center text-[11cqw] leading-[1] font-[760] [font-stretch:75%] tracking-[0.01em] text-esmalte uppercase [text-wrap:balance]">
              {b.name.replace('-', '-\u200b')}
            </span>
          </>
        )}
      />
      <ColorDialog open={open} onClose={() => setOpen(false)} />
    </section>
  )
}
