/**
 * Revestimentos e ferramentas. Nomes de tons, medidas de embalagem e preços são ILUSTRATIVOS:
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

export type ToolArt = 'rolo' | 'trincha' | 'pincel' | 'bandeja' | 'fita' | 'espatula'

export interface CatalogItem {
  id: string
  name: string
  /** uma frase: para que serve */
  note: string
  /** nome do grupo de opções (Embalagem, Tamanho, Largura...) */
  optionLabel: string
  options: Option[]
  /** revestimentos: tons e a textura em cinza que o site tinge */
  tones?: Tone[]
  texture?: string
  /** ferramentas: o desenho */
  art?: ToolArt
}

const tones = (prefix: string, list: Array<[string, string]>): Tone[] =>
  list.map(([name, hex], i) => ({ id: `${prefix}-${i + 1}`, name, hex }))

export const coatings: CatalogItem[] = [
  {
    id: 'cimento-queimado',
    name: 'Cimento queimado',
    note: 'Parede lisa com manchas suaves de cimento, aplicada com desempenadeira.',
    texture: 'cimento-queimado',
    tones: tones('cq', [
      ['Cinza claro', '#d6d4cf'],
      ['Cinza médio', '#b3b1ab'],
      ['Grafite', '#7b7a76'],
      ['Areia', '#d9cdb8'],
      ['Gelo', '#e9e8e3'],
    ]),
    optionLabel: 'Embalagem',
    options: [
      { id: '5kg', label: 'Balde 5 kg', price: 119.9 },
      { id: '25kg', label: 'Balde 25 kg', price: 429.9 },
    ],
  },
  {
    id: 'textura-rustica',
    name: 'Textura rústica',
    note: 'Relevo granulado que disfarça imperfeições, para parede interna e externa.',
    texture: 'textura-rustica',
    tones: tones('tr', [
      ['Branco', '#f1efe9'],
      ['Palha', '#e6d9bd'],
      ['Areia', '#d6c3a0'],
      ['Concreto', '#bdbab2'],
      ['Terracota', '#c98a6a'],
    ]),
    optionLabel: 'Embalagem',
    options: [
      { id: '15kg', label: 'Balde 15 kg', price: 89.9 },
      { id: '25kg', label: 'Balde 25 kg', price: 139.9 },
    ],
  },
  {
    id: 'grafiato',
    name: 'Grafiato',
    note: 'Riscos verticais feitos com a desempenadeira de plástico na massa ainda fresca.',
    texture: 'grafiato',
    tones: tones('gf', [
      ['Branco', '#f3f2ee'],
      ['Marfim', '#ece3cf'],
      ['Cinza', '#c4c3bd'],
      ['Ocre', '#d9b46e'],
      ['Verde sálvia', '#a9b39a'],
    ]),
    optionLabel: 'Embalagem',
    options: [
      { id: '15kg', label: 'Balde 15 kg', price: 94.9 },
      { id: '25kg', label: 'Balde 25 kg', price: 149.9 },
    ],
  },
  {
    id: 'marmorato',
    name: 'Marmorato',
    note: 'Efeito de mármore polido, liso ao toque, com veios aparentes.',
    texture: 'marmorato',
    tones: tones('mm', [
      ['Carrara', '#f2f1ed'],
      ['Travertino', '#e6dac4'],
      ['Grafite', '#8d8c88'],
      ['Verde', '#a7b7a5'],
      ['Rosado', '#e3c7bb'],
    ]),
    optionLabel: 'Embalagem',
    options: [
      { id: '5kg', label: 'Balde 5 kg', price: 159.9 },
      { id: '25kg', label: 'Balde 25 kg', price: 589.9 },
    ],
  },
  {
    id: 'pedra-filete',
    name: 'Pedra em filete',
    note: 'Tiras de pedra natural assentadas em fileiras, para fachada e parede de destaque.',
    texture: 'pedra-filete',
    tones: tones('pf', [
      ['Cinza', '#b9b6ae'],
      ['Ferrugem', '#c49a74'],
      ['Areia', '#d8c7a4'],
      ['Grafite', '#86837d'],
      ['Mista', '#c3ad92'],
    ]),
    optionLabel: 'Quantidade',
    options: [
      { id: '1m2', label: 'Caixa 1 m²', price: 109.9 },
      { id: '5m2', label: '5 caixas (5 m²)', price: 519.9 },
    ],
  },
  {
    id: 'sao-tome',
    name: 'Pedra São Tomé',
    note: 'Placas irregulares de pedra natural, para piso, borda de piscina e parede.',
    texture: 'sao-tome',
    tones: tones('st', [
      ['Amarela', '#e3cf99'],
      ['Branca', '#ece7da'],
      ['Rosa', '#e4c3ae'],
      ['Mista', '#dcc8a3'],
    ]),
    optionLabel: 'Quantidade',
    options: [
      { id: '1m2', label: '1 m²', price: 79.9 },
      { id: '10m2', label: '10 m²', price: 749.9 },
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
