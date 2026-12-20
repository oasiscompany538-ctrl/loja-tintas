import { config } from '../data/config'
import type { CartItem } from '../state/store'
import { formatBRL, priceInfo } from './price'

export interface OrderDetails {
  name: string
  receive: 'entrega' | 'retirada'
  note: string
}

export const whatsappReady = () => /^\d{10,15}$/.test(config.whatsapp.replace(/\D/g, ''))

export function cartTotal(items: CartItem[]) {
  return items.reduce((s, i) => s + i.unitPrice * i.qty, 0)
}

export function buildMessage(items: CartItem[], d: OrderDetails) {
  const total = cartTotal(items)
  const p = priceInfo(total)
  const lines: string[] = [`Olá, ${config.storeName}! Quero fazer este pedido:`, '']
  items.forEach((it, idx) => {
    lines.push(`${idx + 1}. ${it.name}${it.brand ? ` — ${it.brand}` : ''}`)
    const det: string[] = []
    if (it.colorName) det.push(`Cor: ${it.colorName}${it.colorCode ? ` (${it.colorCode})` : ''}`)
    if (it.finish) det.push(`Acabamento: ${it.finish}`)
    if (it.size) det.push(`Tamanho: ${it.size}`)
    if (det.length) lines.push(`   ${det.join(' · ')}`)
    lines.push(`   Quantidade: ${it.qty} × ${formatBRL(it.unitPrice)} = ${formatBRL(it.unitPrice * it.qty)}`)
  })
  lines.push('')
  lines.push(`Total: ${formatBRL(p.base)}`)
  lines.push(`No PIX: ${formatBRL(p.pix)} · ou ${p.installments}x de ${formatBRL(p.installment)} sem juros`)
  lines.push('')
  if (d.name.trim()) lines.push(`Nome: ${d.name.trim()}`)
  lines.push(`Recebimento: ${d.receive === 'entrega' ? 'Entrega' : 'Retirar na loja'}`)
  if (d.note.trim()) lines.push(`Observação: ${d.note.trim()}`)
  lines.push('')
  lines.push('Códigos de cor ilustrativos do site. Podem confirmar estoque, cor e frete?')
  return lines.join('\n')
}

export function whatsappUrl(message: string) {
  const number = config.whatsapp.replace(/\D/g, '')
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}
