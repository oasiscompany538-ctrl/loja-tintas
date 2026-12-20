import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type Lenis from 'lenis'
import { brands, findColor } from '../data/brands'
import { config } from '../data/config'
import type { CanSize, Finish } from '../data/types'
import { inkOn, readableOn } from '../lib/color'

export interface CartItem {
  key: string
  name: string
  brand?: string
  colorName?: string
  colorCode?: string
  hex: string
  finish?: string
  size?: string
  unitPrice: number
  qty: number
}

export interface Selection {
  /** marca em destaque no carrossel */
  brandId: string
  /** cor escolhida (de qualquer marca); null até o cliente tocar em uma cor */
  colorId: string | null
  finish: Finish
  size: CanSize
}

interface Store {
  items: CartItem[]
  add: (item: Omit<CartItem, 'qty'>, qty?: number) => void
  setQty: (key: string, qty: number) => void
  remove: (key: string) => void
  clear: () => void
  count: number
  drawerOpen: boolean
  openDrawer: () => void
  closeDrawer: () => void
  selection: Selection
  select: (s: Partial<Selection>) => void
  lenis: React.MutableRefObject<Lenis | null>
  scrollTo: (target: string) => void
}

const Ctx = createContext<Store | null>(null)
const STORAGE_KEY = 'demao:pedido:v1'
const COLOR_KEY = 'demao:cor:v1'

function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const data = JSON.parse(raw)
    if (!Array.isArray(data)) return []
    return data.filter(
      (i) => i && typeof i.key === 'string' && typeof i.unitPrice === 'number' && typeof i.qty === 'number' && i.qty > 0,
    )
  } catch {
    return []
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadCart)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [selection, setSelection] = useState<Selection>(() => {
    let colorId: string | null = null
    try {
      colorId = localStorage.getItem(COLOR_KEY)
    } catch {
      /* sem armazenamento */
    }
    const found = findColor(colorId)
    return { brandId: found?.brand.id ?? brands[0].id, colorId: found ? colorId : null, finish: 'fosco', size: '18' }
  })
  const lenis = useRef<Lenis | null>(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      /* armazenamento indisponível: o pedido continua na memória */
    }
  }, [items])

  // A cor escolhida vira a cor de destaque do site.
  useEffect(() => {
    const accent = findColor(selection.colorId)?.color.hex ?? config.defaultAccent
    const root = document.documentElement.style
    root.setProperty('--accent', accent)
    root.setProperty('--accent-ink', inkOn(accent))
    root.setProperty('--accent-text', readableOn(accent))
    try {
      if (selection.colorId) localStorage.setItem(COLOR_KEY, selection.colorId)
    } catch {
      /* sem armazenamento */
    }
  }, [selection.colorId])

  const add = useCallback((item: Omit<CartItem, 'qty'>, qty = 1) => {
    setItems((prev) => {
      const found = prev.find((p) => p.key === item.key)
      if (found) return prev.map((p) => (p.key === item.key ? { ...p, qty: Math.min(99, p.qty + qty) } : p))
      return [...prev, { ...item, qty }]
    })
  }, [])
  const setQty = useCallback(
    (key: string, qty: number) =>
      setItems((prev) => prev.map((p) => (p.key === key ? { ...p, qty: Math.max(1, Math.min(99, qty)) } : p))),
    [],
  )
  const remove = useCallback((key: string) => setItems((prev) => prev.filter((p) => p.key !== key)), [])
  const clear = useCallback(() => setItems([]), [])
  const select = useCallback((s: Partial<Selection>) => setSelection((prev) => ({ ...prev, ...s })), [])

  const scrollTo = useCallback((target: string) => {
    const el = document.querySelector(target)
    if (!el) return
    if (lenis.current) lenis.current.scrollTo(el as HTMLElement, { offset: 0 })
    else el.scrollIntoView({ behavior: 'smooth' })
  }, [])

  const value = useMemo<Store>(
    () => ({
      items,
      add,
      setQty,
      remove,
      clear,
      count: items.reduce((s, i) => s + i.qty, 0),
      drawerOpen,
      openDrawer: () => setDrawerOpen(true),
      closeDrawer: () => setDrawerOpen(false),
      selection,
      select,
      lenis,
      scrollTo,
    }),
    [items, add, setQty, remove, clear, drawerOpen, selection, select, scrollTo],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStore() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useStore fora do StoreProvider')
  return v
}
