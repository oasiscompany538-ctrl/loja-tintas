import type { Brand, Finish, PaletteColor } from './types'

/**
 * Marcas e cartelas. Os nomes e códigos das cores são ILUSTRATIVOS:
 * não correspondem aos nomes nem aos códigos oficiais dos fabricantes.
 * Preços também são ilustrativos.
 */

const palette = (prefix: string, list: Array<[string, string]>): PaletteColor[] =>
  list.map(([name, hex], i) => {
    const n = String(i + 1).padStart(2, '0')
    return { id: `${prefix.toLowerCase()}-${n}`, name, code: `ILU-${prefix}-${n}`, hex }
  })

export const brands: Brand[] = [
  {
    id: 'suvinil',
    name: 'Suvinil',
    signature: '#e8681c',
    basePrice: { '3.6': 129.9, '18': 489.9 },
    colors: palette('SV', [
      ['Laranja Ateliê', '#e8681c'],
      ['Verde Calmo', '#6f9b8a'],
      ['Cinza Névoa', '#cfcfc7'],
      ['Grafite Urbano', '#5f605c'],
      ['Algodão Cru', '#efe9dc'],
      ['Amarelo Girassol', '#f2c230'],
      ['Terracota', '#a85338'],
      ['Azul Profundo', '#1f4b78'],
      ['Verde Mata', '#2b5336'],
      ['Rosa Argila', '#d4867c'],
    ]),
  },
  {
    id: 'coral',
    name: 'Coral',
    signature: '#1e5bb8',
    basePrice: { '3.6': 119.9, '18': 459.9 },
    colors: palette('CR', [
      ['Azul Marinho', '#1d2f55'],
      ['Azul Céu Claro', '#9cc3df'],
      ['Branco Gelo', '#f1f1ec'],
      ['Areia da Praia', '#dbc9a8'],
      ['Verde Oliva', '#6b6d3a'],
      ['Vermelho Tijolo', '#9e3a2b'],
      ['Lavanda Seca', '#a99bb8'],
      ['Mostarda', '#c8962a'],
      ['Petróleo', '#1f5257'],
      ['Chocolate', '#4a2f24'],
    ]),
  },
  {
    id: 'sherwin-williams',
    name: 'Sherwin-Williams',
    signature: '#24356e',
    basePrice: { '3.6': 159.9, '18': 589.9 },
    colors: palette('SW', [
      ['Índigo Noturno', '#24356e'],
      ['Sálvia', '#9aa88d'],
      ['Linho', '#e6dccb'],
      ['Carvão', '#2e2e2c'],
      ['Cobre Velho', '#9a5a34'],
      ['Azul Nórdico', '#5b7d95'],
      ['Rosa Pó', '#e0b9ad'],
      ['Verde Musgo', '#4f5b36'],
      ['Pedra Calcária', '#bdb5a6'],
      ['Vinho', '#5c1f2a'],
    ]),
  },
  {
    id: 'renner',
    name: 'Renner',
    signature: '#1b3f9a',
    basePrice: { '3.6': 134.9, '18': 509.9 },
    colors: palette('RN', [
      ['Azul Cobalto', '#1b3f9a'],
      ['Verde Menta', '#a9d3c0'],
      ['Off-white Neve', '#f3f1ea'],
      ['Caramelo', '#b97836'],
      ['Cinza Chumbo', '#45484a'],
      ['Amarelo Manteiga', '#f1dc96'],
      ['Coral Suave', '#e98a6d'],
      ['Verde Floresta', '#284a33'],
      ['Ameixa', '#5d3550'],
      ['Bege Duna', '#cdb79a'],
    ]),
  },
  {
    id: 'ciacollor',
    name: 'Ciacollor',
    signature: '#c42a35',
    basePrice: { '3.6': 99.9, '18': 379.9 },
    colors: palette('CC', [
      ['Vermelho Carmim', '#c42a35'],
      ['Azul Piscina', '#3aa0b8'],
      ['Branco Puro', '#f6f6f2'],
      ['Verde Limão', '#a9c23f'],
      ['Laranja Pôr do Sol', '#f08a2c'],
      ['Cinza Concreto', '#8c8c86'],
      ['Lilás', '#9a7fbf'],
      ['Marrom Café', '#5a3b2a'],
      ['Amarelo Ouro Velho', '#d8a929'],
      ['Verde Água', '#7cc2b5'],
    ]),
  },
  {
    id: 'maxvinil',
    name: 'Maxvinil',
    signature: '#f1c40f',
    basePrice: { '3.6': 89.9, '18': 329.9 },
    colors: palette('MX', [
      ['Amarelo Canário', '#f1c40f'],
      ['Azul Celeste', '#6fa6d6'],
      ['Branco Neve', '#f4f3ee'],
      ['Verde Bandeira', '#2f8a4a'],
      ['Rosa Chiclete', '#e57aa0'],
      ['Cinza Platina', '#b9bab5'],
      ['Pêssego', '#f4b48c'],
      ['Azul Royal', '#2d4fa3'],
      ['Tabaco', '#7a5434'],
      ['Verde Pistache', '#b9cf8f'],
    ]),
  },
]

export const finishes: Array<{ id: Finish; label: string; note: string; multiplier: number }> = [
  { id: 'fosco', label: 'Fosco', note: 'Disfarça imperfeições da parede', multiplier: 1 },
  { id: 'acetinado', label: 'Acetinado', note: 'Brilho suave, fácil de limpar', multiplier: 1.08 },
  { id: 'semibrilho', label: 'Semibrilho', note: 'Mais resistente à umidade', multiplier: 1.14 },
]

export const sizes = [
  { id: '3.6', label: '3,6 L', liters: 3.6, name: 'Galão' },
  { id: '18', label: '18 L', liters: 18, name: 'Lata' },
] as const

export const getBrand = (id: string | null | undefined) => brands.find((b) => b.id === id)

/** Preço base de uma cor da cartela: marca × tamanho × acabamento. */
export function colorPrice(brand: Brand, size: '3.6' | '18', finish: Finish) {
  const m = finishes.find((f) => f.id === finish)?.multiplier ?? 1
  // arredonda para terminar em ,90
  return Math.round((Math.ceil(brand.basePrice[size] * m - 0.001) - 0.1) * 100) / 100
}

/** Procura uma cor em todas as cartelas (os ids são únicos entre marcas). */
export function findColor(colorId: string | null | undefined) {
  if (!colorId) return null
  for (const brand of brands) {
    const color = brand.colors.find((c) => c.id === colorId)
    if (color) return { brand, color }
  }
  return null
}
