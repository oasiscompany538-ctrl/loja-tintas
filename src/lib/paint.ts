/** Cálculo estimado de tinta. */

export const DOOR_AREA = 0.8 * 2.1 // m² por porta (0,80 × 2,10 m)
export const WINDOW_AREA = 1.2 * 1.2 // m² por janela (1,20 × 1,20 m)

export interface PaintInput {
  width: number
  height: number
  doors: number
  windows: number
  coats: number
  /** m² por litro, por demão */
  yieldPerLiter: number
}

export function estimate(i: PaintInput) {
  const gross = Math.max(0, i.width) * Math.max(0, i.height)
  const openings = Math.max(0, i.doors) * DOOR_AREA + Math.max(0, i.windows) * WINDOW_AREA
  const net = Math.max(0, gross - openings)
  const liters = i.yieldPerLiter > 0 ? (net * Math.max(1, i.coats)) / i.yieldPerLiter : 0
  return { gross, openings, net, liters }
}

/**
 * Escolhe a combinação de latas de 18 L e galões de 3,6 L que cobre os litros
 * pelo menor preço (empate: menos sobra, depois menos embalagens).
 */
export function bestCans(liters: number, price18: number, price36: number) {
  if (liters <= 0) return { n18: 0, n36: 0, total: 0, cost: 0 }
  let best = { n18: 0, n36: 0, total: 0, cost: Infinity }
  const max18 = Math.ceil(liters / 18)
  for (let n18 = 0; n18 <= max18; n18++) {
    const rest = Math.max(0, liters - n18 * 18)
    const n36 = Math.ceil(rest / 3.6 - 1e-9)
    const total = n18 * 18 + n36 * 3.6
    const cost = n18 * price18 + n36 * price36
    const better =
      cost < best.cost - 0.001 ||
      (Math.abs(cost - best.cost) < 0.001 && (total < best.total || (total === best.total && n18 + n36 < best.n18 + best.n36)))
    if (better) best = { n18, n36, total, cost }
  }
  return best
}
