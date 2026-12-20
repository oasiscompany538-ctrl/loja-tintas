/** Utilitários de cor para manter contraste legível (WCAG). */

export const WALL = '#e5e5df'
export const INK = '#1c1c1a'

type RGB = [number, number, number]

export function hexToRgb(hex: string): RGB {
  const h = hex.replace('#', '')
  const n = h.length === 3 ? h.split('').map((c) => c + c).join('') : h
  return [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16)) as RGB
}

const toHex = (rgb: RGB) =>
  '#' + rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')

export function luminance(hex: string) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrast(a: string, b: string) {
  const la = luminance(a)
  const lb = luminance(b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

/** Texto sobre a cor: grafite ou branco, o que tiver mais contraste. */
export const inkOn = (hex: string) => (contrast(hex, INK) >= contrast(hex, '#ffffff') ? INK : '#ffffff')

/** Versão da cor escurecida até ter contraste mínimo sobre a parede (para texto e detalhes). */
export function readableOn(hex: string, bg = WALL, min = 4.5) {
  let rgb = hexToRgb(hex)
  for (let i = 0; i < 40 && contrast(toHex(rgb), bg) < min; i++) {
    rgb = rgb.map((v) => v * 0.9) as RGB
  }
  return toHex(rgb)
}

/** Ajusta claro/escuro de uma cor (amount > 0 clareia, < 0 escurece). */
export function shade(hex: string, amount: number) {
  const rgb = hexToRgb(hex)
  return toHex(rgb.map((v) => (amount >= 0 ? v + (255 - v) * amount : v * (1 + amount))) as RGB)
}

/** Diz se a cor quase desaparece sobre a parede (precisa de contorno). */
export const isNearWall = (hex: string) => contrast(hex, WALL) < 1.35
