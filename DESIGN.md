# Legacy Tintas: sistema visual

Fonte única dos valores: `src/index.css` (bloco `@theme` e as `@utility`). Não use cor, sombra,
raio ou duração soltos nos componentes: se faltar um valor, crie o token aqui primeiro.

## Cores

| Token | Valor | Uso |
|---|---|---|
| `wall` | #e5e5df | Fundo geral (parede) |
| `wall-deep` | #dadad3 | Superfícies afundadas |
| `wall-soft` / `wall-light` / `wall-mid` | #ecece6 / #efefea / #e2e2dc | Parede da simulação do rolo |
| `floor` | #d6d6cf | Rodapé da simulação |
| `steel` | #8a8a84 | Cabo do rolo |
| `ink` | #1c1c1a | Texto e contornos |
| `ink-soft` | #4f4f4a | Texto secundário |
| `line` | ink a 16% | Divisórias |
| `brand` | #f68712 | Laranja do logo; também a cor inicial do `accent` |
| `accent` / `accent-ink` / `accent-text` | dinâmico | Cor escolhida na cartela, a tinta sobre ela e a versão legível sobre a parede. Muda com transição de 700 ms |

## Tipografia

- Títulos: `font-display` (Fraunces), peso 420, `tracking-[-0.02em]`.
- Texto: Inter. Escala do Tailwind (`text-xs` a `text-7xl`); o único tamanho livre é o título do topo.
- `eyebrow`: rótulo acima do título de seção (xs, 500, caixa alta, 0,2em).
- `label-caps`: rótulo de dado (xs, caixa alta, 0,16em).

## Forma, elevação e movimento

| Token | Valor | Uso |
|---|---|---|
| `rounded-full` | pill | Botões, chips, cabeçalho |
| `rounded-field` | 0,75rem | Campos, amostras de cor, avisos |
| `rounded-card` | 1,25rem | Cartões e a simulação |
| `rounded-sheet` | 1,75rem | Cartela (modal e folha) |
| `shadow-lift` | | Amostra sob o mouse |
| `shadow-rise` | | Borda da seção que sobe sobre o topo |
| `shadow-drawer` / `shadow-sheet` / `shadow-modal` | | Gaveta do pedido, folha no celular, modal no desktop |
| `duration-quick` / `base` / `paint` | 300 / 500 / 700 ms | Hover, abrir e fechar, troca de cor |
| `ease-paint` | cubic-bezier(0.22, 1, 0.36, 1) | Toda transição |

## Componentes base

| Classe | Uso |
|---|---|
| `btn btn-primary` | Ação principal, com a cor escolhida. Estado `disabled` vira contorno |
| `btn btn-secondary` | Ação de apoio, contorno |
| `btn-lg` | Junto com `btn`, para concluir um fluxo (56px) |
| `btn-icon` | Só ícone, 48px. Sempre com `aria-label` |
| `field` | Entrada de texto e número, 48px de altura |

Regras: alvo de toque de no mínimo 44px; foco visível com contorno `ink`; com movimento reduzido,
transições ficam instantâneas e o topo mostra a imagem parada.
