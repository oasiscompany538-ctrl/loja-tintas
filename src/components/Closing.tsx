import { Tape } from './Tape'
import { config } from '../data/config'
import { faq } from '../data/content'
import { brands } from '../data/brands'
import { whatsappReady } from '../lib/whatsapp'

/** Mostra campos [PREENCHER] com destaque discreto, para não passarem despercebidos. */
function Fill({ children }: { children: string }) {
  if (!children.includes('[PREENCHER]')) return <>{children}</>
  // anotado em fita crepe, como o pintor marca o que falta
  return <span className="rounded-tag bg-fita px-1.5 py-0.5 text-[0.92em] font-medium text-esmalte [box-decoration-break:clone]">{children}</span>
}

export function Services() {
  const blocks = [
    {
      title: 'Entrega',
      rows: [
        ['Onde', config.deliveryArea],
        ['Prazo', config.deliveryTime],
        ['Frete', config.deliveryFee],
      ],
    },
    {
      title: 'Pagamento',
      rows: [
        ['PIX', `${Math.round(config.pixDiscount * 100)}% de desconto sobre o preço base`],
        ['Cartão', `Em até ${config.installments}x sem juros`],
        ['Quando', 'Depois da confirmação do pedido na conversa'],
      ],
    },
    {
      title: 'Retirada',
      rows: [
        ['Endereço', config.address],
        ['Horário', config.openingHours],
        ['Prazo', config.pickupInfo],
      ],
    },
  ]
  return (
    <section id="entrega" aria-labelledby="entrega-title" className="coat-cal relative">
      <Tape />
      <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 md:py-32">
        <h2 id="entrega-title" className="font-display max-w-[16ch] text-[2.75rem] leading-[0.92] text-balance sm:text-6xl md:text-7xl">
          Entrega, pagamento e retirada.
        </h2>
        <div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-0">
          {blocks.map((b, i) => (
            <div key={b.title} className={`md:px-8 ${i ? 'md:border-l md:border-line' : 'md:pl-0'}`}>
              <h3 className="font-display text-3xl leading-none">
                {b.title}
              </h3>
              <dl className="mt-5 space-y-4">
                {b.rows.map(([k, v]) => (
                  <div key={k}>
                    <dt className="meta text-ink-soft">{k}</dt>
                    <dd className="mt-1">
                      <Fill>{v}</Fill>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
        <p className="mt-14 border-t border-line pt-6 text-sm text-ink-soft">
          As cores podem variar conforme a tela. Confira a amostra antes de comprar.
        </p>
      </div>
    </section>
  )
}

export function Faq() {
  return (
    <section id="duvidas" aria-labelledby="duvidas-title" className="coat-cal border-t border-line">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-24 sm:px-8 md:grid-cols-12 md:py-32">
        <div className="md:col-span-4">
          <h2 id="duvidas-title" className="font-display max-w-[10ch] text-[2.75rem] leading-[0.92] text-balance sm:text-6xl">
            Perguntas frequentes
          </h2>
        </div>
        <div className="md:col-span-8">
          {faq.map((f) => (
            <details key={f.q} className="group border-b border-line first:border-t">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-4 text-lg font-semibold [font-stretch:88%] md:text-xl [&::-webkit-details-marker]:hidden">
                {f.q}
                <span
                  aria-hidden="true"
                  className="relative size-4 shrink-0 before:absolute before:inset-x-0 before:top-1/2 before:h-px before:bg-ink after:absolute after:inset-y-0 after:left-1/2 after:w-px after:bg-ink after:transition-transform group-open:after:scale-y-0"
                />
              </summary>
              <p className="max-w-[62ch] pb-6 text-ink-soft">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Footer() {
  const wa = config.whatsapp.replace(/\D/g, '')
  return (
    <footer className="coat-esmalte relative">
      <Tape />
      <div className="mx-auto max-w-7xl px-5 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-20 sm:px-8">
        <img
          src={`${import.meta.env.BASE_URL}media/logo/legacy-tintas-clara.svg`}
          alt={`${config.storeName}: ${config.tagline}`}
          width={1106}
          height={274}
          loading="lazy"
          className="h-auto w-full max-w-[560px]"
        />
        <div className="mt-12 grid gap-8 text-sm sm:grid-cols-2 md:grid-cols-4">
          <div>
            <p className="meta text-ink-soft">Endereço</p>
            <p className="mt-2"><Fill>{config.address}</Fill></p>
          </div>
          <div>
            <p className="meta text-ink-soft">Horário</p>
            <p className="mt-2"><Fill>{config.openingHours}</Fill></p>
          </div>
          <div>
            <p className="meta text-ink-soft">Contato</p>
            <p className="mt-2">
              WhatsApp:{' '}
              {whatsappReady() ? (
                <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener" className="underline underline-offset-4">
                  {config.whatsapp}
                </a>
              ) : (
                <Fill>[PREENCHER]</Fill>
              )}
            </p>
            <p className="mt-1">Instagram: <Fill>{config.instagram}</Fill></p>
            <p className="mt-1">E-mail: <Fill>{config.email}</Fill></p>
          </div>
          <div>
            <p className="meta text-ink-soft">Empresa</p>
            <p className="mt-2">CNPJ: <Fill>{config.cnpj}</Fill></p>
          </div>
        </div>
        <div className="mt-16 space-y-2 border-t border-line pt-6 text-xs leading-relaxed text-ink-soft">
          <p>As cores podem variar conforme a tela. Confira a amostra antes de comprar.</p>
          <p>
            {brands.map((b) => b.name).join(', ')} são marcas de seus respectivos fabricantes. Nomes e códigos de cores exibidos aqui são ilustrativos. Preços
            ilustrativos, sujeitos a confirmação.
          </p>
          <p>
            © {new Date().getFullYear()} {config.storeName}
          </p>
        </div>
      </div>
    </footer>
  )
}
