import type { ReactNode } from 'react'

/** Título grande em letra de placa, e a frase de apoio logo abaixo, na mesma coluna. */
export function SectionHead({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-7xl px-5 pt-20 sm:px-8 md:pt-28">
      <h2 id={id} className="font-display max-w-[16ch] text-[2.75rem] leading-[0.92] text-balance sm:text-6xl md:text-7xl lg:text-[5.5rem]">
        {title}
      </h2>
      <p className="mt-5 max-w-[46ch] text-base leading-relaxed text-ink-soft md:mt-6 md:text-lg">{children}</p>
    </div>
  )
}
