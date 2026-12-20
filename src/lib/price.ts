import { config } from '../data/config'

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export const formatBRL = (v: number) => brl.format(v).replace(/\u00a0/g, ' ')

const round2 = (v: number) => Math.round(v * 100) / 100

/** Tudo parte de um único preço base. */
export function priceInfo(base: number) {
  return {
    base: round2(base),
    pix: round2(base * (1 - config.pixDiscount)),
    installments: config.installments,
    installment: round2(base / config.installments),
  }
}

export const formatLiters = (v: number) =>
  `${v.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} L`
