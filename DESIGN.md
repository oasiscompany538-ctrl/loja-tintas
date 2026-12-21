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
| `paper` | #fbfbf8 | Etiqueta de papel com o nome dos revestimentos e ferramentas |
| `steel` | #8a8a84 | Cabo do rolo |
| `ink` | #1c1c1a | Texto e contornos |
| `ink-soft` | #4f4f4a | Texto secundário |
| `line` | ink a 16% | Divisórias |
| `brand` | #f68712 | Laranja do logo; também a cor inicial do `accent` |
| `accent` / `accent-ink` / `accent-text` | dinâmico | Cor escolhida na cartela, a tinta sobre ela e a versão legível sobre a parede. Muda com transição de 700 ms |

## Tipografia

- Títulos: `font-display` (Fraunces), peso 420, `tracking-[-0.02em]`.
- Texto: Inter. Escala do Tailwind (`text-xs` a `text-7xl`); o único tamanho livre é o título do topo.
- `meta`: rótulo de dado (sm, 500), sempre em caixa normal.
- Sem rótulo pequeno acima dos títulos e sem caixa alta em rótulos: o título da seção já diz o que ela é.

## Forma, elevação e movimento

| Token | Valor | Uso |
|---|---|---|
| `rounded-tag` | 3px | Etiquetas, placas de amostra, quadradinho de cor |
| `rounded-chip` | 0,375rem | Botões, escolhas, cabeçalho (formato de amostra de tinta) |
| `rounded-field` | 0,75rem | Campos, amostras de cor, avisos |
| `rounded-card` | 1,25rem | Cartões e a simulação |
| `rounded-sheet` | 1,75rem | Cartela (modal e folha) |
| `shadow-lift` | | Amostra sob o mouse |
| `shadow-tag` / `shadow-bevel` | | Etiqueta de papel; espessura das placas de revestimento |
| `shadow-rise` | | Borda da seção que sobe sobre o topo |
| `shadow-drawer` / `shadow-sheet` / `shadow-modal` | | Gaveta do pedido, folha no celular, modal no desktop |
| `duration-quick` / `base` / `paint` | 300 / 500 / 700 ms | Hover, abrir e fechar, troca de cor |
| `ease-paint` | cubic-bezier(0.22, 1, 0.36, 1) | Toda transição |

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
escolhida; no secundário e nos ícones, `wall-deep`. É o único efeito de hover chamativo do site.

## Carrossel 3D e mini tela

`Carousel3D` recebe qualquer lista (latas, placas, ferramentas) e `Sheet` é a mini tela comum.
Três seções usam os dois: Tintas (`BrandsSection` + `ColorDialog`), Revestimentos e Ferramentas
(`CatalogSection`, dados em `src/data/catalog.ts`). As placas de revestimento são texturas em cinza
(`public/media/revestimentos/`) tingidas pelo tom com `mix-blend-mode: multiply`; as ferramentas
são SVG (`ToolArt`) e a tinta nelas usa a cor escolhida na cartela.

Regras: alvo de toque de no mínimo 44px; foco visível com contorno `ink`; com movimento reduzido,
transições ficam instantâneas e o topo mostra a imagem parada.
