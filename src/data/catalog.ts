/**
 * Impermeabilizantes e ferramentas. Nomes de tons, medidas de embalagem e preços são ILUSTRATIVOS:
 * troque pelos produtos e valores reais da loja.
 */

export interface Tone {
  id: string
  name: string
  hex: string
}

export interface Option {
  id: string
  label: string
  /** preço base em reais; PIX e parcelado saem dele */
  price: number
}

export type PackKind = 'balde' | 'lata' | 'caixa' | 'galao' | 'pote'

export type ToolArt = 'rolo' | 'trincha' | 'pincel' | 'bandeja' | 'fita' | 'espatula'

export interface CatalogItem {
  id: string
  name: string
  /** uma frase: para que serve */
  note: string
  /** nome do grupo de opções (Embalagem, Tamanho, Largura...) */
  optionLabel: string
  options: Option[]
  /** tons do produto (impermeabilizantes) */
  tones?: Tone[]
  /** impermeabilizantes: a embalagem desenhada e o nome curto do rótulo */
  pack?: PackKind
  short?: string
  /** ferramentas: o desenho */
  art?: ToolArt
}

const tones = (prefix: string, list: Array<[string, string]>): Tone[] =>
  list.map(([name, hex], i) => ({ id: `${prefix}-${i + 1}`, name, hex }))

export const sealants: CatalogItem[] = [
  {
    id: 'manta-liquida',
    name: 'Manta líquida acrílica',
    short: 'Manta líquida',
    note: 'Para lajes e telhados que pegam sol e chuva. Forma uma película elástica que acompanha a dilatação da laje.',
    pack: 'balde',
    tones: tones('ml', [
      ['Branco', '#f2f2ee'],
      ['Cinza', '#a9aba7'],
      ['Vermelho cerâmica', '#a5523a'],
    ]),
    optionLabel: 'Embalagem',
    options: [
      { id: '4kg', label: 'Balde 4 kg', price: 109.9 },
      { id: '18kg', label: 'Balde 18 kg', price: 389.9 },
    ],
  },
  {
    id: 'tinta-emborrachada',
    name: 'Tinta emborrachada',
    short: 'Emborrachada',
    note: 'Para paredes externas que tomam chuva. Película elástica que cobre fissuras finas e deixa a parede lavável.',
    pack: 'lata',
    tones: tones('te', [
      ['Branco', '#f2f2ee'],
      ['Gelo', '#e6e4dc'],
      ['Cinza claro', '#c9cac5'],
      ['Areia', '#d8cbb2'],
    ]),
    optionLabel: 'Embalagem',
    options: [
      { id: '3.6', label: 'Galão 3,6 L', price: 129.9 },
      { id: '18', label: 'Lata 18 L', price: 469.9 },
    ],
  },
  {
    id: 'argamassa-polimerica',
    name: 'Argamassa polimérica',
    short: 'Argamassa polimérica',
    note: 'Para banheiros, cozinhas, caixas d’água e piscinas. Pó e resina misturados na hora, aplicados com trincha em demãos cruzadas.',
    pack: 'caixa',
    tones: tones('ap', [['Cinza cimento', '#9c9d99']]),
    optionLabel: 'Embalagem',
    options: [
      { id: '4kg', label: 'Caixa 4 kg', price: 59.9 },
      { id: '18kg', label: 'Caixa 18 kg', price: 189.9 },
    ],
  },
  {
    id: 'hidrorrepelente',
    name: 'Hidrorrepelente de silicone',
    short: 'Hidrorrepelente',
    note: 'Para tijolo à vista, pedra e concreto aparente. Não muda a aparência: a água bate e escorre.',
    pack: 'galao',
    tones: tones('hr', [['Incolor', '#dfe6e6']]),
    optionLabel: 'Embalagem',
    options: [
      { id: '1l', label: 'Frasco 1 L', price: 39.9 },
      { id: '5l', label: 'Galão 5 L', price: 159.9 },
    ],
  },
  {
    id: 'emulsao-asfaltica',
    name: 'Emulsão asfáltica',
    short: 'Emulsão asfáltica',
    note: 'Para fundações, baldrames e muros de arrimo, onde a parede fica enterrada. Aplicada a frio, sem chama.',
    pack: 'lata',
    tones: tones('ea', [['Preto', '#232321']]),
    optionLabel: 'Embalagem',
    options: [
      { id: '3.6', label: 'Galão 3,6 L', price: 69.9 },
      { id: '18', label: 'Lata 18 L', price: 249.9 },
    ],
  },
  {
    id: 'selante-trincas',
    name: 'Selante acrílico para trincas',
    short: 'Selante de trincas',
    note: 'Para trincas e fissuras antes de pintar. Fica flexível depois de seco e aceita tinta por cima.',
    pack: 'pote',
    tones: tones('st', [
      ['Branco', '#f2f2ee'],
      ['Cinza', '#b4b5b0'],
    ]),
    optionLabel: 'Embalagem',
    options: [
      { id: '1kg', label: 'Pote 1 kg', price: 34.9 },
      { id: '2.5kg', label: 'Balde 2,5 kg', price: 74.9 },
    ],
  },
]

export const tools: CatalogItem[] = [
  {
    id: 'rolo-la',
    name: 'Rolo de lã',
    note: 'Para paredes e tetos com tinta acrílica ou látex. Lã de pelo médio, não solta fiapos.',
    art: 'rolo',
    optionLabel: 'Largura',
    options: [
      { id: '9', label: '9 cm', price: 19.9 },
      { id: '15', label: '15 cm', price: 29.9 },
      { id: '23', label: '23 cm', price: 39.9 },
    ],
  },
  {
    id: 'trincha',
    name: 'Trincha',
    note: 'Para cantos, rodapés, portas e esquadrias. Cerdas firmes que seguram a tinta.',
    art: 'trincha',
    optionLabel: 'Largura',
    options: [
      { id: '1', label: '1 polegada', price: 9.9 },
      { id: '2', label: '2 polegadas', price: 14.9 },
      { id: '3', label: '3 polegadas', price: 19.9 },
    ],
  },
  {
    id: 'pincel',
    name: 'Pincel de recorte',
    note: 'Ponta chanfrada para fazer o recorte entre parede e teto sem fita.',
    art: 'pincel',
    optionLabel: 'Tamanho',
    options: [
      { id: 'p', label: 'Pequeno', price: 12.9 },
      { id: 'm', label: 'Médio', price: 17.9 },
    ],
  },
  {
    id: 'bandeja',
    name: 'Bandeja de pintura',
    note: 'Com rampa para tirar o excesso de tinta do rolo.',
    art: 'bandeja',
    optionLabel: 'Para rolo de',
    options: [
      { id: '15', label: 'até 15 cm', price: 11.9 },
      { id: '23', label: 'até 23 cm', price: 16.9 },
    ],
  },
  {
    id: 'fita-crepe',
    name: 'Fita crepe',
    note: 'Protege rodapé, batente e tomada. Sai sem deixar cola.',
    art: 'fita',
    optionLabel: 'Largura (rolo de 50 m)',
    options: [
      { id: '18', label: '18 mm', price: 8.9 },
      { id: '24', label: '24 mm', price: 10.9 },
      { id: '48', label: '48 mm', price: 18.9 },
    ],
  },
  {
    id: 'desempenadeira',
    name: 'Desempenadeira de aço',
    note: 'Para aplicar e queimar o cimento, a textura e o marmorato.',
    art: 'espatula',
    optionLabel: 'Tamanho',
    options: [
      { id: 'p', label: '12 × 25 cm', price: 24.9 },
      { id: 'g', label: '12 × 30 cm', price: 29.9 },
    ],
  },
]
