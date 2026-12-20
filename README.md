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
| `src/data/content.ts` | perguntas frequentes |

Todo preço parte de um único valor base: o PIX e o parcelado são calculados em `src/lib/price.ts`.

## Quadros da animação do topo

São os 81 primeiros quadros de `tinta.mp4` (até a tinta chegar ao ponto onde para), melhorados com um script Python/OpenCV:
redução de ruído de compressão, ampliação 2x com rede neural (FSRCNN), nitidez nas bordas, cor da tinta mais viva,
parede alisada e a borda de baixo suavizada. Saem em 2560×1440 (computador) e 1080×1440 (celular, recorte central), WebP.
A animação toca sozinha ao abrir o site; os ajustes de onde a tinta para ficam em `src/components/Hero.tsx`.

`public/media/hero.webp` e `hero-mobile.webp` são a imagem parada mostrada com "reduzir movimento" ativado.

## Logo

`public/media/logo/` tem a logo Legacy Tintas tirada do arquivo da fachada (sem as medidas), em SVG:
completa, só a marca, e as versões claras para fundo escuro. O favicon é o pincel da logo.

## Publicação

- **GitHub Pages:** o workflow `.github/workflows/pages.yml` compila e publica a cada push na `main`. Ative em *Settings → Pages → Source: GitHub Actions*.
- **Vercel:** `npx vercel deploy dist --prod` (o `vite.config.ts` usa `base: './'`, então funciona na raiz e em subpasta).
