import { useEffect, useId, useRef, useState } from 'react'
import { config } from '../data/config'
import { isNearWall } from '../lib/color'
import { formatBRL, priceInfo } from '../lib/price'
import { buildMessage, cartTotal, whatsappReady, whatsappUrl, type OrderDetails } from '../lib/whatsapp'
import { useStore } from '../state/store'

export function CartDrawer() {
  const { items, drawerOpen, closeDrawer, setQty, remove, clear, lenis } = useStore()
  const panelRef = useRef<HTMLDivElement>(null)
  const lastFocus = useRef<HTMLElement | null>(null)
  const [details, setDetails] = useState<OrderDetails>({ name: '', receive: 'entrega', note: '' })
  const [warning, setWarning] = useState('')
  const titleId = useId()
  const total = cartTotal(items)
  const p = priceInfo(total)

  useEffect(() => {
    if (drawerOpen) {
      lastFocus.current = document.activeElement as HTMLElement
      lenis.current?.stop()
      document.documentElement.style.overflow = 'hidden'
      requestAnimationFrame(() => panelRef.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus())
    } else {
      lenis.current?.start()
      document.documentElement.style.overflow = ''
      setWarning('')
      lastFocus.current?.focus?.({ preventScroll: true })
    }
  }, [drawerOpen, lenis])

  // Esc fecha e Tab fica preso no painel
  useEffect(() => {
    if (!drawerOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer()
      if (e.key !== 'Tab' || !panelRef.current) return
      const f = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input, textarea, select, [tabindex]:not([tabindex="-1"])'),
      )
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
  }, [drawerOpen, closeDrawer])

  const send = () => {
    if (!items.length) return
    if (!whatsappReady()) {
      setWarning('O WhatsApp da loja ainda não foi configurado. Preencha o número em src/data/config.ts (campo whatsapp).')
      return
    }
    setWarning('')
    window.open(whatsappUrl(buildMessage(items, details)), '_blank', 'noopener')
  }

  return (
    <div className={`fixed inset-0 z-50 ${drawerOpen ? '' : 'pointer-events-none'}`} aria-hidden={!drawerOpen} inert={!drawerOpen}>
      <div
        onClick={closeDrawer}
        className={`absolute inset-0 bg-ink/40 transition-opacity duration-500 ${drawerOpen ? 'opacity-100' : 'opacity-0'}`}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-lenis-prevent
        className={`absolute inset-y-0 right-0 flex w-full max-w-[440px] flex-col bg-wall transition-[transform,visibility] duration-500 ease-[var(--ease-paint)] ${
          drawerOpen ? 'visible translate-x-0 shadow-[-30px_0_60px_-30px_rgba(0,0,0,0.4)]' : 'invisible translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-3 sm:px-6">
          <h2 id={titleId} className="font-display text-2xl font-[420]">
            Seu pedido
          </h2>
          <button
            type="button"
            onClick={closeDrawer}
            data-autofocus
            aria-label="Fechar pedido"
            className="grid size-12 place-items-center rounded-full border border-ink/20 hover:border-ink/60"
          >
            <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-5 sm:px-6">
          {items.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-display text-2xl">O pedido está vazio.</p>
              <p className="mt-2 text-sm text-ink-soft">Escolha uma cor na cartela ou um produto do catálogo.</p>
            </div>
          ) : (
            <>
              <ul>
                {items.map((it) => (
                  <li key={it.key} className="flex gap-4 border-b border-line py-5">
                    <span
                      className={`mt-1 size-11 shrink-0 rounded-full ${isNearWall(it.hex) ? 'border border-line' : ''}`}
                      style={{ backgroundColor: it.hex }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium leading-snug">{it.name}</p>
                      <p className="text-sm text-ink-soft">
                        {[it.brand, it.colorName && `${it.colorName} (${it.colorCode})`, it.size].filter(Boolean).join(' · ')}
                      </p>
                      <div className="mt-3 flex items-center justify-between gap-3">
                        <div className="flex items-center rounded-full border border-ink/25">
                          <button
                            type="button"
                            onClick={() => setQty(it.key, it.qty - 1)}
                            disabled={it.qty <= 1}
                            aria-label={`Diminuir quantidade de ${it.name}`}
                            className="grid size-11 place-items-center rounded-full disabled:opacity-30"
                          >
                            −
                          </button>
                          <span className="w-8 text-center tabular-nums" aria-live="polite" aria-label={`Quantidade: ${it.qty}`}>
                            {it.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => setQty(it.key, it.qty + 1)}
                            aria-label={`Aumentar quantidade de ${it.name}`}
                            className="grid size-11 place-items-center rounded-full"
                          >
                            +
                          </button>
                        </div>
                        <p className="font-medium tabular-nums">{formatBRL(it.unitPrice * it.qty)}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => remove(it.key)}
                        className="mt-1 min-h-11 text-sm text-ink-soft underline underline-offset-4 hover:text-ink"
                      >
                        Remover
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              <fieldset className="mt-6">
                <legend className="text-sm font-medium">Como prefere receber?</legend>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {(['entrega', 'retirada'] as const).map((r) => (
                    <label
                      key={r}
                      className={`flex min-h-12 cursor-pointer items-center justify-center rounded-full border text-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink ${
                        details.receive === r ? 'border-ink bg-ink text-wall' : 'border-ink/25'
                      }`}
                    >
                      <input
                        type="radio"
                        name="recebimento"
                        className="sr-only"
                        checked={details.receive === r}
                        onChange={() => setDetails((d) => ({ ...d, receive: r }))}
                      />
                      {r === 'entrega' ? 'Entrega' : 'Retirar na loja'}
                    </label>
                  ))}
                </div>
              </fieldset>
              <label className="mt-4 block text-sm font-medium">
                Seu nome <span className="font-normal text-ink-soft">(opcional)</span>
                <input
                  value={details.name}
                  onChange={(e) => setDetails((d) => ({ ...d, name: e.target.value }))}
                  autoComplete="name"
                  className="mt-2 min-h-12 w-full rounded-xl border border-ink/25 bg-wall px-4 font-normal"
                />
              </label>
              <label className="mt-4 block text-sm font-medium">
                Observação <span className="font-normal text-ink-soft">(opcional)</span>
                <textarea
                  value={details.note}
                  onChange={(e) => setDetails((d) => ({ ...d, note: e.target.value }))}
                  rows={2}
                  placeholder="Bairro para entrega, melhor horário…"
                  className="mt-2 w-full rounded-xl border border-ink/25 bg-wall px-4 py-3 font-normal placeholder:text-ink-soft"
                />
              </label>
              <button type="button" onClick={clear} className="mb-6 mt-2 min-h-11 text-sm text-ink-soft underline underline-offset-4 hover:text-ink">
                Esvaziar pedido
              </button>
            </>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-line px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4 sm:px-6">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-ink-soft">Total</span>
              <span className="text-lg font-medium tabular-nums">{formatBRL(p.base)}</span>
            </div>
            <div className="flex items-baseline justify-between text-sm text-ink-soft">
              <span>No PIX ({Math.round(config.pixDiscount * 100)}% off)</span>
              <span className="tabular-nums">{formatBRL(p.pix)}</span>
            </div>
            <div className="flex items-baseline justify-between text-sm text-ink-soft">
              <span>No cartão</span>
              <span className="tabular-nums">
                {p.installments}x de {formatBRL(p.installment)}
              </span>
            </div>
            <button
              type="button"
              onClick={send}
              className="mt-4 inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full border border-ink/80 bg-accent px-6 text-base font-medium text-accent-ink transition-[background-color,color] duration-700"
            >
              Enviar pedido pelo WhatsApp
            </button>
            {warning && (
              <p role="alert" className="mt-3 rounded-xl border border-ink/30 px-4 py-3 text-sm">
                {warning}
              </p>
            )}
            <p className="mt-3 text-xs text-ink-soft">Valores ilustrativos. Estoque, frete e cor são confirmados na conversa.</p>
          </div>
        )}
      </div>
    </div>
  )
}
