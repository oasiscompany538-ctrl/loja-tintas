# Legacy Tintas: sistema visual

Tokens em `src/index.css` (`@theme` do Tailwind v4). Verdade do produto em `PRODUCT.md`.

**A ideia:** a página é pintada com as tintas que escorrem no topo. Cada seção é uma parede inteira
numa demão (cal, esmalte preto ou laranja Legacy), e as emendas levam fita crepe, como o pintor faz
para o barrado sair reto. Nada de cards iguais nem amostrinhas soltas num fundo branco.

## Cores

Tintas fixas:

| Token | Hex | Uso |
|---|---|---|
| `cal` / `cal-deep` | #eeeeea / #e3e3dd | Parede caiada: topo, impermeabilizantes, entrega, dúvidas, mini telas |
| `esmalte` | #1a1a18 | Esmalte preto: tintas, ferramentas, rodapé; texto sobre cal e laranja |
| `laranja` (= `brand`) | #f68712 | Laranja da logo: a calculadora inteira |
| `fita` / `fita-deep` | #dccb9a / #c9b57f | Fita crepe: emendas, medidas da calculadora, campos [PREENCHER] |
| `paper` | #fbfbf8 | Etiquetas de papel e campos de formulário |
| `wall-soft`, `wall-light`, `wall-mid`, `floor`, `steel` | | Cena do rolo na cartela |
| `porta`, `vidro` | #d6c3a0 / #cfd9dc | Portas e janelas da parede da calculadora |

**Demãos (`.coat-cal`, `.coat-esmalte`, `.coat-laranja`):** cada seção recebe uma. A demão
define `--ground`, `--fg`, `--fg-soft`, `--edge` e redeclara os papéis `wall`, `wall-deep`,
`ink`, `ink-soft` e `line`. Por isso `text-ink`, `border-line`, `chip-on` e os botões
se viram sozinhos no preto e no laranja. Ordem na página: cal (topo), esmalte (tintas), cal
(impermeabilizantes), esmalte (ferramentas), laranja (calculadora), cal (entrega e dúvidas), esmalte (rodapé).

**Cor escolhida:** `accent`, `accent-ink` e `accent-text` mudam com a cor que a pessoa
escolhe (`state/store.tsx`, com transição). A ação principal usa `--primary`: a cor escolhida no
cal e no esmalte, e o esmalte preto sobre o laranja.

## Tipografia

Uma família: **Archivo** variável (`@fontsource-variable/archivo`, eixos de peso e largura).

- Títulos (`.font-display`): largura 72%, peso 720, tracking -0.01em, entrelinha 0,9 a 0,92,
  caixa baixa. Seção: 2,75rem no celular até 5,5rem; topo até 6rem.
- Texto: largura normal, peso 400, entrelinha folgada, medida até 46 a 62 caracteres.
- Botões: peso 600, largura 88%. Números com `tabular-nums`.
- Sem caixa alta em rótulos, sem eyebrow acima de título, sem numeração 01/02/03, sem ponto
  mediano separando informação (use vírgula).

## Forma, elevação e movimento

- Raios quase retos: `tag` 2px, `chip` 3px, `field` 4px, `card` 6px, `sheet` 10px.
- Contornos de 1,5px em `ink` (ou `line` quando apoio).
- Sombras sempre com deslocamento e desfoque (`lift`, `tag`, `drawer`, `sheet`, `modal`, `tape`).
- Movimento: `ease-paint`, durações `quick` 300, `base` 500, `paint` 700. O momento único é a
  tinta escorrendo no topo; o resto só responde a quem toca (giro do carrossel, segunda demão,
  parede da calculadora).

## Fita crepe (`Tape`)

`<Tape />` no começo de cada seção com `relative`: fica sobre a emenda, ocupa 78% da largura
(86% no celular), ponta direita rasgada (`--tape-tear`) e pregas do papel (`--tape-crepe`).
Decorativa: `aria-hidden`. Os campos [PREENCHER] também aparecem "anotados" em fita.

## Parede da calculadora (`WallPlan`)

SVG em escala com as medidas digitadas: parede crua em `cal`, demão na cor escolhida (opacidade
cresce com as demãos), portas e janelas nas medidas que a conta desconta, cotas em fita crepe.
Sem cor escolhida, a parede aparece hachurada. Aberturas que não cabem no desenho são avisadas na
legenda e continuam na conta. Tem `role="img"` com descrição completa.

## Componentes base

| Classe | Uso |
|---|---|
| `btn btn-primary` | Ação principal, na cor escolhida. Contorno cheio de tinta, canto curto |
| `btn btn-secondary` | Ação de apoio, parede com contorno |
| `btn-lg` | Junto com `btn`, para concluir um fluxo (56px) |
| `btn-icon` | Só ícone, quadrado de 48px. Sempre com `aria-label` |
| `chip` / `chip-on` | Escolha (marca, acabamento, embalagem). Marcada fica preenchida de tinta (`ink`) |
| `field` | Entrada de texto e número, 48px de altura |

**Segunda demão:** ao passar o mouse (ou ao tocar), uma camada entra da esquerda com a borda
irregular do pincel (`--brush-edge`) e cobre o botão: no principal, um tom mais fundo da cor
escolhida; no secundário e nos ícones, `wall-deep` da demão em que estão. É o único efeito de hover chamativo do site.

## Carrossel 3D e mini tela

`Carousel3D` recebe qualquer lista (latas, embalagens, ferramentas) e `Sheet` é a mini tela comum.
Três seções usam os dois: Tintas (`BrandsSection` + `ColorDialog`), Impermeabilizantes e Ferramentas
(`CatalogSection`, dados em `src/data/catalog.ts`). Os impermeabilizantes são embalagens em SVG
(`PackArt`: balde, lata, caixa, galão ou pote) sem marca, com rótulo em `esmalte`, o nome em Archivo
estreita, "impermeabilizante" em `laranja`, a faixa do tom escolhido e gotas d'água paradas no rótulo;
o tom também pinta a tampa. As ferramentas são SVG (`ToolArt`) e a tinta nelas usa a cor escolhida.

Regras: alvo de toque de no mínimo 44px; foco visível com contorno `ink`; com movimento reduzido,
transições ficam instantâneas e o topo mostra a imagem parada.
