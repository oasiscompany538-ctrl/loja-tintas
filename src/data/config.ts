/**
 * Configuração da loja. Troque os valores aqui; o resto do site lê deste arquivo.
 * Campos com "[PREENCHER]" aparecem assim no site até serem preenchidos.
 */
export const config = {
  /** Nome provisório da loja. Troque pelo nome real. */
  storeName: 'Demão',
  tagline: 'Tintas e cores',

  /**
   * WhatsApp que recebe os pedidos, só números, com DDI e DDD.
   * Exemplo: '5565999999999'. Enquanto estiver vazio, o botão avisa que falta configurar.
   */
  whatsapp: '',

  /** Desconto no PIX (0.05 = 5%). Valor ilustrativo: ajuste à sua política. */
  pixDiscount: 0.05,
  /** Número de parcelas sem juros no cartão. */
  installments: 3,

  /** Cor de destaque antes de o cliente escolher uma (laranja da tinta do topo). */
  defaultAccent: '#d97015',

  address: '[PREENCHER] Rua, número, bairro, cidade/UF',
  cnpj: '[PREENCHER]',
  openingHours: '[PREENCHER] Seg. a sex., 00h às 00h · Sáb., 00h às 00h',
  deliveryArea: '[PREENCHER] Bairros ou cidades atendidas',
  deliveryTime: '[PREENCHER] Prazo de entrega',
  deliveryFee: '[PREENCHER] Valor ou regra do frete',
  pickupInfo: '[PREENCHER] Prazo para retirada após a confirmação',
  instagram: '[PREENCHER]',
  email: '[PREENCHER]',
} as const

export type Config = typeof config
