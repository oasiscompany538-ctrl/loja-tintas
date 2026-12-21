import type { CatalogItem, Tone } from '../data/catalog'

const BASE = import.meta.env.BASE_URL

/**
 * Placa de amostra de revestimento, como as do mostruário da loja.
 * A textura vem em cinza e é tingida pelo tom escolhido (multiplicação).
 */
export function MaterialBoard({ item, tone, className = '' }: { item: CatalogItem; tone: Tone; className?: string }) {
  return (
    <span
      className={`relative block aspect-[4/5] overflow-hidden rounded-tag transition-[background-color] duration-paint ${className}`}
      style={{ backgroundColor: tone.hex }}
    >
      <img
        src={`${BASE}media/revestimentos/${item.texture}.webp`}
        alt=""
        width={800}
        height={800}
        loading="lazy"
        decoding="async"
        draggable={false}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover mix-blend-multiply"
      />
      {/* luz rasante de vitrine */}
      <span aria-hidden="true" className="absolute inset-0 rounded-[inherit] bg-[linear-gradient(115deg,rgb(255_255_255/0.22),transparent_45%,rgb(0_0_0/0.10))] shadow-bevel" />
    </span>
  )
}
