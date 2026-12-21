import type { ReactNode } from 'react'

/** Título da seção à esquerda e a frase de apoio à direita. */
export function SectionHead({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-7xl px-5 pt-16 sm:px-8 md:pt-24">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <h2 id={id} className="font-display max-w-[18ch] text-4xl leading-[1] font-[420] tracking-[-0.02em] text-balance sm:text-5xl md:text-6xl">
          {title}
        </h2>
        <p className="max-w-[40ch] text-ink-soft">{children}</p>
      </div>
    </div>
  )
}
