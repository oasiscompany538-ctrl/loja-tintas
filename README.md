# Demão: loja de tintas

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

Gerados de `tinta.mp4` com ffmpeg (120 quadros desktop, 60 recortados para celular). A animação toca sozinha ao abrir o site e para no quadro 40 (desktop) / 20 (celular), definidos em `src/components/Hero.tsx`:

```bash
ffmpeg -i tinta.mp4 -vf "select='not(mod(n\,2))',setpts=N/TB" -fps_mode vfr -c:v libwebp -quality 72 -start_number 0 public/frames/desktop/f%03d.webp
ffmpeg -i tinta.mp4 -vf "select='not(mod(n\,4))',setpts=N/TB,crop=540:720" -fps_mode vfr -c:v libwebp -quality 66 -start_number 0 public/frames/mobile/f%03d.webp
```

`public/media/hero.webp` é a imagem mostrada enquanto os quadros carregam e com "reduzir movimento" ativado.

## Publicação

- **GitHub Pages:** o workflow `.github/workflows/pages.yml` compila e publica a cada push na `main`. Ative em *Settings → Pages → Source: GitHub Actions*.
- **Vercel:** `npx vercel deploy dist --prod` (o `vite.config.ts` usa `base: './'`, então funciona na raiz e em subpasta).
