import { useState } from 'react'
import { config } from '../data/config'
import { useStore } from '../state/store'

const links = [
  { href: '#marcas', label: 'Marcas e cores' },
  { href: '#produtos', label: 'Produtos' },
  { href: '#calculadora', label: 'Calculadora' },
  { href: '#duvidas', label: 'Dúvidas' },
]

export function Header() {
  const { count, openDrawer, scrollTo } = useStore()
  const [menu, setMenu] = useState(false)

  const go = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault()
    setMenu(false)
    scrollTo(href)
  }

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-5">
      <a
        href="#marcas"
        className="pointer-events-auto absolute left-3 top-3 -translate-y-20 rounded-full bg-ink px-4 py-3 text-sm text-wall focus:translate-y-0"
      >
        Pular para o conteúdo
      </a>
      <div className="mx-auto flex max-w-7xl items-start justify-between gap-3">
        <a
          href="#topo"
          onClick={(e) => {
            e.preventDefault()
            window.scrollTo({ top: 0 })
            scrollTo('#topo')
          }}
          className="font-display pointer-events-auto inline-flex min-h-12 items-center rounded-full border border-line bg-wall px-5 text-xl font-[480] tracking-[-0.01em]"
        >
          {config.storeName}
        </a>

        <nav aria-label="Principal" className="pointer-events-auto hidden rounded-full border border-line bg-wall px-2 md:block">
          <ul className="flex">
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href} onClick={(e) => go(e, l.href)} className="inline-flex min-h-12 items-center px-4 text-sm hover:underline hover:underline-offset-4">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="pointer-events-auto flex gap-2">
          <button
            type="button"
            onClick={() => setMenu((m) => !m)}
            aria-expanded={menu}
            aria-controls="menu-movel"
            className="inline-flex min-h-12 items-center rounded-full border border-line bg-wall px-4 text-sm md:hidden"
          >
            Menu
          </button>
          <button
            type="button"
            onClick={openDrawer}
            className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line bg-wall pl-4 pr-2 text-sm font-medium"
          >
            Pedido
            <span
              className={`grid h-8 min-w-8 place-items-center rounded-full px-2 text-xs tabular-nums transition-[background-color,color] duration-700 ${
                count ? 'bg-accent text-accent-ink' : 'bg-ink/10 text-ink'
              }`}
            >
              {count}
              <span className="sr-only"> {count === 1 ? 'item' : 'itens'}</span>
            </span>
          </button>
        </div>
      </div>

      {menu && (
        <nav id="menu-movel" aria-label="Principal" className="pointer-events-auto mx-auto mt-2 max-w-7xl rounded-3xl border border-line bg-wall p-2 md:hidden">
          <ul>
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href} onClick={(e) => go(e, l.href)} className="flex min-h-12 items-center rounded-2xl px-4 text-base hover:bg-ink/5">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  )
}
