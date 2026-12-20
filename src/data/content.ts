import { config } from './config'

/** Textos de apoio: perguntas frequentes. Edite à vontade. */
export const faq: Array<{ q: string; a: string }> = [
  {
    q: 'Preciso criar conta para comprar?',
    a: 'Não. Você monta o pedido aqui, toca em "Enviar pelo WhatsApp" e a mensagem sai pronta, com todos os itens. A confirmação de estoque, frete e pagamento é feita na conversa.',
  },
  {
    q: 'Os nomes e códigos das cores são os oficiais das marcas?',
    a: 'Não. A cartela do site usa nomes e códigos ilustrativos para ajudar na escolha. Na conversa pelo WhatsApp conferimos com você a cor equivalente no catálogo do fabricante.',
  },
  {
    q: 'A cor da tela é igual à da parede pintada?',
    a: 'Nem sempre. Brilho, calibração da tela e iluminação do ambiente mudam a percepção. Antes de comprar, confira uma amostra física ou um teste na própria parede.',
  },
  {
    q: 'Quanto de tinta eu preciso?',
    a: 'Use a calculadora desta página: ela desconta portas e janelas e considera o número de demãos. O resultado é uma estimativa; o rendimento real varia com a porosidade e a cor anterior da parede.',
  },
  {
    q: 'Como funciona o pagamento?',
    a: `PIX com ${Math.round(config.pixDiscount * 100)}% de desconto ou cartão em até ${config.installments}x sem juros. Os dados de pagamento são enviados pela loja na conversa, depois da confirmação do pedido.`,
  },
  {
    q: 'Posso retirar na loja?',
    a: 'Sim. Escolha "Retirar na loja" no pedido. Avisamos pelo WhatsApp quando estiver separado.',
  },
]
