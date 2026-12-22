# Legacy Tintas: site da loja

Vite + React + TypeScript + Tailwind CSS 4 + GSAP (ScrollTrigger) + Lenis. Sem back-end.

```bash
npm install
npm run dev      # desenvolvimento
npm run build    # gera dist/ para publicar em qualquer hospedagem estática
```

## Onde trocar o conteúdo

| Arquivo | O que tem |
| --- | --- |
| `src/data/config.ts` | nome da loja, **número do WhatsApp**, desconto no PIX, parcelas, endereço, CNPJ e os campos `[PREENCHER]` |
| `src/data/brands.ts` | marcas, preço base por lata (3,6 L e 18 L), acabamentos e as cartelas de 10 cores (nomes e códigos ilustrativos) |
| `src/data/catalog.ts` | impermeabilizantes (tons, embalagens) e ferramentas (medidas), com preços ilustrativos |
| `src/data/content.ts` | perguntas frequentes |

Todo preço parte de um único valor base: o PIX e o parcelado são calculados em `src/lib/price.ts`.

## Vídeo do topo

`public/media/tinta-desktop.{mp4,webm}` e `tinta-mobile.{mp4,webm}` são os primeiros 3,4 s de `tinta.mp4`
(até a tinta chegar ao ponto onde para), tratados assim:

1. de 24 para 60 quadros por segundo, com interpolação de movimento do FFmpeg (`minterpolate`);
2. cada quadro melhorado com Python/OpenCV: redução de ruído de compressão, ampliação 2x com rede neural
   (FSRCNN), nitidez nas bordas, cor da tinta mais viva, parede alisada e a borda de baixo suavizada;
3. codificados em H.264 (MP4) e VP9 (WebM), 2560×1440 no computador e 1080×1440 no celular (recorte central).

O navegador toca o vídeo sozinho ao abrir o site, sem som. Onde a tinta para fica em `src/components/Hero.tsx`.
Se o aparelho bloquear a reprodução automática (modo de economia), aparece o último quadro.

`public/media/hero.webp` e `hero-mobile.webp` são a imagem parada mostrada com "reduzir movimento" ativado.

## Impermeabilizantes e ferramentas

Os impermeabilizantes são embalagens desenhadas em SVG, sem marca (`src/components/PackArt.tsx`: balde, lata,
caixa, galão ou pote), com o tom escolhido na tampa e no rótulo. As ferramentas são desenhos em SVG
(`src/components/ToolArt.tsx`). Troque nomes, tons e preços em
`src/data/catalog.ts`.

## Logo

`public/media/logo/` tem a logo Legacy Tintas tirada do arquivo da fachada (sem as medidas), em SVG:
completa, só a marca, e as versões claras para fundo escuro. O favicon é o pincel da logo.

## Publicação

- **GitHub Pages:** o workflow `.github/workflows/pages.yml` compila e publica a cada push na `main`. Ative em *Settings → Pages → Source: GitHub Actions*.
- **Vercel:** `npx vercel deploy dist --prod` (o `vite.config.ts` usa `base: './'`, então funciona na raiz e em subpasta).
