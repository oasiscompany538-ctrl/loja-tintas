export type Finish = 'fosco' | 'acetinado' | 'semibrilho'
export type CanSize = '3.6' | '18'

export interface PaletteColor {
  id: string
  /** Nome ilustrativo, não é o nome oficial do fabricante. */
  name: string
  /** Código ilustrativo, não é o código oficial do fabricante. */
  code: string
  hex: string
}

export interface Brand {
  id: string
  name: string
  /** Cor da tinta escorrendo na lata do carrossel. */
  signature: string
  /** Preço base em reais (acabamento fosco) por tamanho de lata. */
  basePrice: Record<CanSize, number>
  colors: PaletteColor[]
}

export type Category = 'parede' | 'piso' | 'esmalte' | 'impermeabilizante' | 'textura' | 'acessorio'

export interface Product {
  id: string
  name: string
  /** id da marca em brands.ts, ou null para acessórios sem marca. */
  brandId: string | null
  category: Category
  /** Embalagem exibida (ex.: "18 L", "25 kg", "unidade"). */
  size: string
  /** Preço base único: PIX e parcelado são calculados a partir dele. */
  price: number
  /** Cor da tinta (ou do acessório) usada no desenho. */
  color: string
  /** Tipo de desenho. */
  art: 'can' | 'bucket' | 'roller' | 'brush'
  description: string
}
