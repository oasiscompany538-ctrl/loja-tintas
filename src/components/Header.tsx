import { useEffect, useState } from 'react'
import { config } from '../data/config'
import { useStore } from '../state/store'

const links = [
  { href: '#marcas', label: 'Tintas' },
  { href: '#impermeabilizantes', label: 'Impermeabilizantes' },
  { href: '#ferramentas', label: 'Ferramentas' },
  { href: '#calculadora', label: 'Calculadora' },
  { href: '#duvidas', label: 'Dúvidas' },
]

export function Header() {
  const { count, openDrawer, scrollTo } = useStore()
  const [menu, setMenu] = useState(false)
  // a logo do topo já aparece grande no início; a do cabeçalho surge depois dele
  const [pastHero, setPastHero] = useState(false)
  useEffect(() => {
    const on = () => setPastHero(window.scrollY > window.innerHeight * 0.55)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  const go = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault()
    setMenu(false)
    scrollTo(href)
  }

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-5">
      <a
        href="#marcas"
        className="pointer-events-auto absolute left-3 top-3 -translate-y-20 rounded-chip bg-ink px-4 py-3 text-sm text-wall focus:translate-y-0"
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
          aria-label={`${config.storeName}: início`}
          className={`inline-flex min-h-12 items-center rounded-chip border-[1.5px] border-ink bg-cal px-4 transition-[opacity,transform,visibility] duration-base ${
            pastHero ? 'pointer-events-auto visible opacity-100' : 'invisible -translate-y-2 opacity-0'
          }`}
        >
          <img src={`${import.meta.env.BASE_URL}media/logo/legacy-tintas-marca.svg`} alt="" width={960} height={218} className="h-7 w-auto" />
        </a>

        <nav aria-label="Principal" className="pointer-events-auto hidden rounded-chip border-[1.5px] border-ink bg-cal px-1 lg:block">
          <ul className="flex">
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href} onClick={(e) => go(e, l.href)} className="inline-flex min-h-12 items-center px-3.5 text-sm font-medium hover:underline hover:decoration-accent hover:decoration-2 hover:underline-offset-[6px]">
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
            className="inline-flex min-h-12 items-center rounded-chip border-[1.5px] border-ink bg-cal px-4 text-sm lg:hidden"
          >
            Menu
          </button>
          <button
            type="button"
            onClick={openDrawer}
            className="inline-flex min-h-12 items-center gap-2 rounded-chip border-[1.5px] border-ink bg-cal pl-4 pr-2 text-sm font-medium"
          >
            Pedido
            <span
              className={`grid h-8 min-w-8 place-items-center rounded-tag px-2 text-xs tabular-nums transition-[background-color,color] duration-paint ${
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
        <nav id="menu-movel" aria-label="Principal" className="pointer-events-auto mx-auto mt-2 max-w-7xl rounded-field border-[1.5px] border-ink bg-cal p-2 lg:hidden">
          <ul>
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href} onClick={(e) => go(e, l.href)} className="flex min-h-12 items-center rounded-chip px-4 text-base hover:bg-ink/5">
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
