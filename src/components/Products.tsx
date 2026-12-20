import { useId, useMemo, useState } from 'react'
import { brands, getBrand } from '../data/brands'
import { categories, priceRanges, products } from '../data/products'
import type { Category, Product } from '../data/types'
import { formatBRL, priceInfo } from '../lib/price'
import { useStore } from '../state/store'
import { Brush, Can, Roller } from './Can'

const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

export function Products() {
  const [query, setQuery] = useState('')
  const [brand, setBrand] = useState('')
  const [category, setCategory] = useState<Category | ''>('')
  const [range, setRange] = useState('')
  const ids = { q: useId(), b: useId(), r: useId() }

  const filtered = useMemo(() => {
    const q = normalize(query.trim())
    const r = priceRanges.find((x) => x.id === range)
    return products.filter((p) => {
      if (brand && p.brandId !== brand) return false
      if (category && p.category !== category) return false
      if (r && !(p.price >= r.min && p.price < r.max)) return false
      if (q) {
        const hay = normalize(
          [p.name, p.description, getBrand(p.brandId)?.name ?? '', categories.find((c) => c.id === p.category)?.label ?? '', p.size].join(' '),
        )
        if (!q.split(/\s+/).every((w) => hay.includes(w))) return false
      }
      return true
    })
  }, [query, brand, category, range])

  const active = Boolean(query || brand || category || range)
  const reset = () => {
    setQuery('')
    setBrand('')
    setCategory('')
    setRange('')
  }

  const selectCls =
    'min-h-12 w-full appearance-none rounded-full border border-ink/25 bg-wall bg-[length:12px] bg-[right_1.1rem_center] bg-no-repeat pl-5 pr-10 text-[0.95rem] hover:border-ink/60'
  const chevron = {
    backgroundImage:
      "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'%3E%3Cpath d='M1 1.5l5 5 5-5' fill='none' stroke='%231c1c1a' stroke-width='1.5'/%3E%3C/svg%3E\")",
  }

  return (
    <section id="produtos" aria-labelledby="produtos-title" className="relative bg-wall">
      <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 md:py-32">
        <p className="text-xs font-medium uppercase tracking-[0.22em] text-ink-soft">Produtos</p>
        <div className="mt-3 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <h2 id="produtos-title" className="font-display max-w-[16ch] text-4xl leading-[1] font-[420] tracking-[-0.02em] text-balance sm:text-5xl md:text-6xl">
            Do fundo ao último retoque.
          </h2>
          <p className="max-w-[40ch] text-ink-soft">Tintas, esmaltes, impermeabilizante, textura e o que mais a pintura pedir.</p>
        </div>

        <div className="mt-10 grid gap-3 md:grid-cols-[1.4fr_1fr_1fr]">
          <div className="relative">
            <label htmlFor={ids.q} className="sr-only">
              Buscar produto
            </label>
            <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-5 top-1/2 size-4 -translate-y-1/2 text-ink-soft" aria-hidden="true">
              <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.7" />
              <path d="M16 16l4.5 4.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
            <input
              id={ids.q}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar: esmalte, piso, rolo…"
              className="min-h-12 w-full rounded-full border border-ink/25 bg-wall pl-12 pr-5 text-[0.95rem] placeholder:text-ink-soft hover:border-ink/60"
            />
          </div>
          <div>
            <label htmlFor={ids.b} className="sr-only">
              Marca
            </label>
            <select id={ids.b} value={brand} onChange={(e) => setBrand(e.target.value)} className={selectCls} style={chevron}>
              <option value="">Todas as marcas</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={ids.r} className="sr-only">
              Faixa de preço
            </label>
            <select id={ids.r} value={range} onChange={(e) => setRange(e.target.value)} className={selectCls} style={chevron}>
              <option value="">Qualquer preço</option>
              {priceRanges.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div role="group" aria-label="Categoria" className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {[{ id: '' as const, label: 'Todas' }, ...categories].map((c) => {
            const on = category === c.id
            return (
              <button
                key={c.id || 'todas'}
                type="button"
                aria-pressed={on}
                onClick={() => setCategory(c.id)}
                className={`min-h-11 shrink-0 rounded-full border px-4 text-sm transition-colors ${
                  on ? 'border-ink bg-ink text-wall' : 'border-ink/25 hover:border-ink/60'
                }`}
              >
                {c.label}
              </button>
            )
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4 text-sm text-ink-soft">
          <p aria-live="polite">
            {filtered.length} {filtered.length === 1 ? 'produto' : 'produtos'}
          </p>
          <div className="flex items-center gap-4">
            <span>Valores ilustrativos</span>
            {active && (
              <button type="button" onClick={reset} className="min-h-11 font-medium text-ink underline underline-offset-4">
                Limpar filtros
              </button>
            )}
          </div>
        </div>

        {filtered.length ? (
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((p) => (
              <ProductItem key={p.id} p={p} />
            ))}
          </ul>
        ) : (
          <div className="py-20 text-center">
            <p className="font-display text-3xl">Nada com esses filtros.</p>
            <button type="button" onClick={reset} className="mt-4 min-h-11 font-medium underline underline-offset-4">
              Limpar filtros
            </button>
          </div>
        )}
      </div>
    </section>
  )
}

function ProductItem({ p }: { p: Product }) {
  const { add } = useStore()
  const [added, setAdded] = useState(false)
  const brand = getBrand(p.brandId)
  const info = priceInfo(p.price)
  const cat = categories.find((c) => c.id === p.category)!.label

  const onAdd = () => {
    add({
      key: `prod:${p.id}`,
      name: p.name,
      brand: brand?.name,
      hex: p.color,
      size: p.size,
      unitPrice: p.price,
    })
    setAdded(true)
    window.setTimeout(() => setAdded(false), 2200)
  }

  return (
    <li className="flex flex-col border-b border-line py-8 sm:px-6 sm:max-lg:[&:nth-child(2n)]:border-l lg:[&:not(:nth-child(3n+1))]:border-l">
      <div className="mx-auto w-40 md:w-44">
        {p.art === 'roller' ? (
          <Roller color={p.color} className="w-full" />
        ) : p.art === 'brush' ? (
          <Brush color={p.color} className="w-full" />
        ) : (
          <Can color={p.color} shape={p.art === 'bucket' ? 'bucket' : 'can'} label={p.size} className="w-full" />
        )}
      </div>
      <p className="mt-6 text-xs uppercase tracking-[0.16em] text-ink-soft">
        {brand ? brand.name : 'Acessório'} · {cat}
      </p>
      <h3 className="mt-1 text-lg leading-snug font-medium">{p.name}</h3>
      <p className="mt-1 text-sm text-ink-soft">
        {p.size} · {p.description}
      </p>
      <div className="mt-auto flex items-end justify-between gap-4 pt-6">
        <div>
          <p className="text-2xl font-medium tracking-tight tabular-nums">
            {formatBRL(info.pix)} <span className="text-sm font-normal text-ink-soft">no PIX</span>
          </p>
          <p className="text-sm text-ink-soft tabular-nums">
            {formatBRL(info.base)} ou {info.installments}x de {formatBRL(info.installment)}
          </p>
        </div>
        <button
          type="button"
          onClick={onAdd}
          aria-label={`Adicionar ${p.name} ao pedido`}
          className={`inline-flex min-h-12 shrink-0 items-center rounded-full border px-5 text-sm font-medium transition-[background-color,color,border-color] duration-500 ${
            added ? 'border-ink/80 bg-accent text-accent-ink' : 'border-ink/25 hover:border-ink/70'
          }`}
        >
          {added ? 'Adicionado' : 'Adicionar'}
        </button>
      </div>
    </li>
  )
}
