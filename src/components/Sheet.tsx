import { useEffect, useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useStore } from '../state/store'

/**
 * Mini tela que abre ao tocar num item do carrossel.
 * No celular sobe como uma folha de baixo; no computador aparece no centro.
 * Trava a rolagem da página, prende o Tab, fecha com Esc ou tocando fora, e devolve o foco.
 */
export function Sheet({
  open,
  onClose,
  title,
  thumb,
  onPrev,
  onNext,
  prevLabel,
  nextLabel,
  closeLabel,
  children,
}: {
  open: boolean
  onClose: () => void
  title: string
  thumb: ReactNode
  onPrev: () => void
  onNext: () => void
  prevLabel: string
  nextLabel: string
  closeLabel: string
  children: ReactNode
}) {
  const { lenis } = useStore()
  const panelRef = useRef<HTMLDivElement>(null)
  const lastFocus = useRef<HTMLElement | null>(null)
  const titleId = useId()
  const wasOpen = useRef(false)

  useEffect(() => {
    if (open) {
      wasOpen.current = true
      lastFocus.current = document.activeElement as HTMLElement
      lenis.current?.stop()
      document.documentElement.style.overflow = 'hidden'
      requestAnimationFrame(() => panelRef.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus({ preventScroll: true }))
    } else if (wasOpen.current) {
      wasOpen.current = false
      lenis.current?.start()
      document.documentElement.style.overflow = ''
      lastFocus.current?.focus?.({ preventScroll: true })
    }
  }, [open, lenis])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key !== 'Tab' || !panelRef.current) return
      const f = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])'),
      ).filter((el) => !(el instanceof HTMLInputElement && el.type === 'radio' && !el.checked))
      if (!f.length) return
      const first = f[0]
      const last = f[f.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  return createPortal(
    <div className={`fixed inset-0 z-50 ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open} inert={!open}>
      <div onClick={onClose} className={`absolute inset-0 bg-ink/45 transition-opacity duration-base ${open ? 'opacity-100' : 'opacity-0'}`} />
      <div className="pointer-events-none absolute inset-0 flex items-end justify-center md:items-center md:p-6">
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          data-lenis-prevent
          className={`pointer-events-auto flex max-h-[92svh] w-full flex-col overflow-hidden rounded-t-sheet bg-wall shadow-sheet transition-[transform,opacity,visibility] duration-base ease-[var(--ease-paint)] md:max-h-[88svh] md:max-w-5xl md:rounded-sheet md:shadow-modal ${
            open ? 'visible translate-y-0 opacity-100 md:scale-100' : 'invisible translate-y-full opacity-100 md:translate-y-6 md:scale-[0.96] md:opacity-0'
          }`}
        >
          {/* puxador (celular) */}
          <div className="mx-auto mt-2.5 h-1.5 w-12 shrink-0 rounded-full bg-ink/15 md:hidden" aria-hidden="true" />

          <div className="flex shrink-0 items-center gap-3 border-b border-line px-4 py-3 sm:px-6">
            <div className="grid h-12 w-12 shrink-0 place-items-center">{thumb}</div>
            <h2 id={titleId} className="font-display line-clamp-2 min-w-0 flex-1 text-xl leading-[1.05] font-[420] text-balance sm:text-3xl">
              {title}
            </h2>
            <button type="button" onClick={onPrev} aria-label={prevLabel} className="btn-icon">
              <Chevron d="M15 5l-7 7 7 7" />
            </button>
            <button type="button" onClick={onNext} aria-label={nextLabel} className="btn-icon">
              <Chevron d="M9 5l7 7-7 7" />
            </button>
            <button
              type="button"
              onClick={onClose}
              data-autofocus
              aria-label={closeLabel}
              className="btn-icon border-ink bg-ink text-wall before:hidden hover:bg-ink/85"
            >
              <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto overscroll-contain px-4 pb-8 pt-5 sm:px-6">{children}</div>
        </div>
      </div>
    </div>,
    document.body,
  )
}

export function Chevron({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
      <path d={d} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
