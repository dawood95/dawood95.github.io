// Caffeine, for the title of the CoCoa post. It is the input compound in the slides' overview.
// A six-membered ring fused to a five-membered ring, two C=O, and three methyls on nitrogens.
import { painter, seed, poly, brush, css } from './wc.mjs'

const B = 62 // bond length
const deg = (d) => (d * Math.PI) / 180
const add = (p, a, r = B) => [p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r]
const dir = (c, p) => Math.atan2(p[1] - c[1], p[0] - c[0]) // outward from center c through atom p
const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]

export function molecule(cv) {
  const P = painter(cv); seed(21)
  // Six-membered ring with a vertical edge on the right, shared with the five-membered ring
  const c6 = [640, 470]
  const [C5, C4, N3, C2, N1, C6] = [-30, 30, 90, 150, 210, 270].map((d) => add(c6, deg(d)))
  const six = [C5, C4, N3, C2, N1, C6]
  const R5 = B / (2 * Math.sin(deg(36))), apothem = B / (2 * Math.tan(deg(36)))
  const c5 = [C5[0] + apothem, (C5[1] + C4[1]) / 2]
  const [N7, C8, N9] = [288, 0, 72].map((d) => add(c5, deg(d), R5))
  const five = [C5, N7, C8, N9, C4]

  const O6 = add(C6, dir(c6, C6)), O2 = add(C2, dir(c6, C2))
  const methyls = [[N1, add(N1, dir(c6, N1))], [N3, add(N3, dir(c6, N3))], [N7, add(N7, dir(c5, N7))]]

  // A pale wash inside each ring
  P.layer((g) => {
    poly(g, six, '#f6dca0', 0.9)
    poly(g, five, '#f4d28a', 0.9)
  }, { wob: 6, wobs: 50, edge: 0.6, dens: 0.75, pool: 0.5, r: 3, wide: 18 })

  // Bonds. A double bond out of a ring is two strokes side by side.
  const singles = [], doubles = [[C6, O6], [C2, O2]]
  const ring = (v) => v.forEach((p, k) => singles.push([p, v[(k + 1) % v.length]]))
  ring(six); singles.push([C5, N7], [N7, C8], [C8, N9], [N9, C4], ...methyls)
  const stroke = (g, p, q, w = 3.2) => brush(g, [p, [(p[0] + q[0]) / 2 + 0.6, (p[1] + q[1]) / 2 - 0.6], q], (t) => w - 0.8 * Math.abs(t - 0.5), '#c58a2e')
  P.layer((g) => {
    for (const [p, q] of singles) stroke(g, p, q)
    for (const [p, q] of doubles) {
      const a = Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.PI / 2, o = 5
      for (const s of [-1, 1]) stroke(g, add(p, a, s * o), add(q, a, s * o), 2.6)
    }
  }, { wob: 1.6, wobs: 14, edge: 0.8, dens: 1.05, pool: 0.35, r: 1.4, wide: 6 })

  // The second line of the two ring double bonds, C4=C5 and C8=N9, inside their rings
  P.layer((g) => {
    for (const [c, p, q] of [[c6, C5, C4], [c5, C8, N9]]) {
      const a = lerp(c, p, 0.72), b = lerp(c, q, 0.72)
      brush(g, [lerp(a, b, 0.15), lerp(a, b, 0.85)], 2.2, '#d79c3c')
    }
  }, { wob: 1.4, wobs: 12, edge: 0.7, dens: 0.9, pool: 0.3, r: 1.2, wide: 5 })

  // Nitrogens in the blue of the pond, oxygens in rose
  P.layer((g) => {
    const dot = ([x, y], c) => { g.fillStyle = css(c); g.beginPath(); g.arc(x, y, 15, 0, 7); g.fill() }
    for (const p of [N1, N3, N7, N9]) dot(p, '#7fa3d6')
    for (const p of [O2, O6]) dot(p, '#e3937f')
  }, { wob: 2.4, wobs: 10, edge: 0.9, dens: 0.95, pool: 0.45, r: 2, wide: 8 })
  P.finish()

  const all = [...six, ...five, O2, O6, ...methyls.flat()]
  const xs = all.map((p) => p[0]), ys = all.map((p) => p[1])
  return [Math.min(...xs) - 15, Math.min(...ys) - 15, Math.max(...xs) + 15, Math.max(...ys) + 15]
}
