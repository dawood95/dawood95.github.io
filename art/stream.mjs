// The water that runs through the Work and Projects pages, seen from above like the pond, in the same
// light. Each scene is one flat picture on white paper, for `mix-blend-mode: multiply`.
import { glx, NOISE } from './gl.mjs'
import { posed } from './koi.mjs'
import { painter, seed, R, mix, poly, brush, curve, loop, css, hex } from './wc.mjs'

const PAPER = [252, 253, 254]
const canvas = (width, height) => Object.assign(document.createElement('canvas'), { width, height })

// Take the paper out of a painting, except inside `solid`. Paint also hides a little of what is below: `hide`.
function lift(sheet, solid = [], hide = 1.7) {
  const { width, height } = sheet, c = canvas(width, height), g = c.getContext('2d')
  g.drawImage(sheet, 0, 0)
  const im = g.getImageData(0, 0, width, height), d = im.data
  const m = canvas(width, height), k = m.getContext('2d')
  k.scale(width / 1440, width / 1440)
  for (const p of solid) { k.beginPath(); p.forEach((q) => k.lineTo(q[0], q[1])); k.fill() }
  const keep = k.getImageData(0, 0, width, height).data
  for (let i = 0; i < d.length; i += 4) {
    let a = 1 - Math.min(1, d[i] / PAPER[0], d[i + 1] / PAPER[1], d[i + 2] / PAPER[2])
    a = Math.max(a < 0.02 ? 0 : Math.min(1, a * hide), keep[i + 3] / 255)
    if (a) for (let j = 0; j < 3; j++) d[i + j] = Math.max(0, (d[i + j] - PAPER[j] * (1 - a)) / a)
    d[i + 3] = a * 255
  }
  g.putImageData(im, 0, 0)
  return c
}

// Pools of very wet paint, laid one over the other. Each is { at: outline, tint: two colors, lost: places
// where the edge dissolves [x, y, radius], dens }. Elsewhere the pigment gathers in a thin line at the edge.
const PAD = 160
const WET = NOISE + `uniform sampler2D M; uniform vec2 size; uniform float k, sd, dens; uniform vec3 c1, c2; uniform vec4 lost[6]; out vec4 o;
void main(){
  vec2 p = vec2(gl_FragCoord.x, size.y * k - gl_FragCoord.y) / k;
  vec2 q = p + (vec2(fbm(p / 110. + sd), fbm(p / 110. + sd + 41.)) - .5) * 62. + (vec2(fbm(p / 26. + sd), fbm(p / 26. + sd + 9.)) - .5) * 11. + (vec2(vn(p / 3.4), vn(p / 3.4 + 7.)) - .5) * 1.3;
  float f = texture(M, (q + ${PAD}.) / (size + ${2 * PAD}.)).a;
  float wet = .75 * smoothstep(.56, .7, fbm(p / 150. + sd * 1.7));
  for (int i = 0; i < 6; i++) { float d = length(p - lost[i].xy) / max(lost[i].z, 1.); wet = max(wet, smoothstep(1.2, .35, d)); }
  float s = mix(.012, .46, wet), m = smoothstep(.5 - s, .5 + s, f);
  float rim = (1. - wet) * exp(-max(0., f - .5) / .03) * smoothstep(.485, .5, f);
  float tooth = .5 * vn(p * .9) + .5 * vn(p * 1.9 + 9.), pool = fbm(p / 80. + sd), fine = fbm(p / 19. + sd * 3.);
  float back = smoothstep(.02, 0., abs(fbm(p / 120. + sd * 2.3) - .5)) * smoothstep(.48, .62, fbm(p / 70. + sd)); // where water ran back into the paint
  vec3 D = -log(mix(c1, c2, smoothstep(.36, .64, fbm(p / 170. + sd * 4.)))) * dens;
  D *= mix(.5, 1.45, smoothstep(.25, .75, pool)) * mix(.84, 1.16, fine) * (1. + (tooth - .5) * .42) * (1. + rim * .7 + back * .2);
  o = vec4(exp(-D * m), 1.);
}`
function water(w, h, k, pools) {
  const out = canvas(w * k, h * k), X = glx(out), { gl } = X, wet = X.full(WET), t = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, t)
  for (const [n, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, n, v)
  gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT)
  gl.enable(gl.BLEND); gl.blendFunc(gl.DST_COLOR, gl.ZERO)
  pools.forEach(({ at, tint, lost = [], dens = 1, soft = 26 }, i) => {
    const m = canvas(w + 2 * PAD, h + 2 * PAD), g = m.getContext('2d')
    g.filter = `blur(${soft}px)`; g.translate(PAD, PAD); poly(g, at, '#ffffff')
    gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, m)
    X.bind(null); gl.useProgram(wet)
    gl.uniform4fv(gl.getUniformLocation(wet, 'lost'), Array.from({ length: 6 }, (_, j) => [...(lost[j] ?? [-9e3, 0, 1]), 0]).flat())
    X.pass(wet, { M: t, size: [w, h], k, sd: 3.1 + i * 7.7, dens, c1: hex(tint[0]), c2: hex(tint[1]) }, null)
  })
  return out
}
// Strokes of the current, like those on the pond. Each is [points, half width, colour].
function current(g, w, h, k, list, drops = []) {
  const s = canvas(1440 * k, 900 * k), P = painter(s), fit = Math.min(1440 / w, 900 / h), side = h > w, f = side ? Math.min(1440 / h, 900 / w) : fit
  const turn = (d) => (c) => { if (side) c.transform(0, -f, f, 0, 0, 900); else c.scale(f, f); d(c) }
  for (const c of new Set(list.map((l) => l[2]))) P.layer(turn((g) => list.forEach(([p, r, q]) => q === c &&
    brush(g, curve(p, 24), (t) => r * Math.sin(Math.PI * Math.min(1, t * 0.96 + 0.02)) ** 0.6 * (1 - 0.35 * t), c))),
  { wob: 4, wobs: 60, edge: 0.35, pool: 0.9, dry: 0.12, r: 3, gran: 0.8, wide: 20, soft: 0.25, dens: 0.42 })
  P.layer(turn((g) => { for (const [x, y, r] of drops) { g.fillStyle = css('#a3c6e6'); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill() } }), { wob: 1.6, wobs: 9, edge: 0.9, dens: 0.75 })
  P.finish()
  g.save()
  g.globalCompositeOperation = 'multiply'
  if (side) g.transform(0, 1 / f, -1 / f, 0, 900 / f, 0); else g.scale(1 / f, 1 / f)
  g.drawImage(lift(s), 0, 0, 1440, 900)
  g.restore()
}

// A koi along `path` (the middle of its body, nose first), painted at the size it is shown
function koi(g, k, pool, name, path, pose) {
  const P = curve(path, 24), box = (i) => [Math.min(...P.map((p) => p[i])), Math.max(...P.map((p) => p[i]))]
  const L = P.reduce((s, p, i) => s + (i ? Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0), 0), room = L * 0.68
  let [[x0, x1], [y0, y1]] = [box(0), box(1)]
  const side = y1 - y0 > x1 - x0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, [a, b] = side ? [y1 - y0, x1 - x0] : [x1 - x0, y1 - y0]
  const z = Math.min(1440 / (a + room), 900 / (b + room)), K = Math.min(5, (1.15 * k) / z)
  const on = ([x, y]) => (side ? [720 + (y - cy) * z, 450 - (x - cx) * z] : [720 + (x - cx) * z, 450 + (y - cy) * z])
  const top = canvas(1440 * K, 900 * K), under = canvas(1440 * K, 900 * K), { body, fins, whiskers } = posed(top, under, name, path.map(on), pose)
  const fish = lift(top, [body]), h = fish.getContext('2d')
  // No color outside the outline
  const m = canvas(fish.width, fish.height), c = m.getContext('2d')
  c.scale(K, K); c.filter = `blur(${K * 0.8}px)`; c.lineWidth = 5; c.lineJoin = 'round'
  for (const p of [body, whiskers, ...fins]) { c.beginPath(); p.forEach((q) => c.lineTo(...q)); c.closePath(); c.fill(); c.stroke() }
  h.globalCompositeOperation = 'destination-in'; h.drawImage(m, 0, 0)
  const put = (sheet, dx, dy) => {
    g.save(); g.translate(cx + dx, cy + dy); if (side) g.rotate(Math.PI / 2); g.scale(1 / z, 1 / z); g.imageSmoothingQuality = 'high'
    g.drawImage(sheet, -720, -450, 1440, 900); g.restore()
  }
  // The shadow lies on the ground of the pond, so it ends where the water ends
  const cast = canvas(g.canvas.width, g.canvas.height), d = cast.getContext('2d'), page = g
  g = d; d.scale(k, k); put(lift(under), L * 0.04, L * 0.085); g = page
  d.globalCompositeOperation = 'destination-in'; d.filter = `blur(${2 * k}px)`; d.drawImage(pool, 0, 0, cast.width / k, cast.height / k)
  g.globalCompositeOperation = 'multiply'; g.drawImage(cast, 0, 0, cast.width / k, cast.height / k); g.globalCompositeOperation = 'source-over'
  put(fish, 0, 0)
}

// Lotus leaves of the pond, at any size and turn: [x, y, radius, turn, seed, squash]
function shade(g, list) {
  g.save(); g.globalCompositeOperation = 'multiply'
  g.filter = `blur(${9 * g.getTransform().a}px)`; g.fillStyle = 'rgba(150, 182, 226, .5)'
  for (const [x, y, r, a, , q = 1] of list) { g.beginPath(); g.ellipse(x + 8 + r * 0.09, y + 14 + r * 0.16, r * 0.97, r * 0.9 * q, 0, 0, 7); g.fill() }
  g.restore()
}
// A leaf seen from close by: the veins fork, and the color runs over them in places
function wide(cv, a, sd) {
  const P = painter(cv), n = 13, T = 6.2832; seed(sd)
  const f = (t) => 400 * (1 + 0.03 * Math.sin(t * 3 + sd) + 0.022 * Math.sin(t * 7 + sd * 2.3) + 0.009 * Math.sin(t * 17 + sd))
  const at = (t, k) => { const w = f(t) * k, b = 1 - k; return [720 - 40 * b + Math.cos(t + a) * w, 450 - 34 * b + Math.sin(t + a) * w * 0.95] }
  const rim = Array.from({ length: 160 }, (_, i) => at((i / 160) * T, 1))
  P.layer((g) => poly(g, rim, '#dbe9c6'), { wob: 2.4, edge: 1.2, pool: 0.6, wide: 16, gran: 0.8 })
  // Wet color first, in no order: warm where the light falls, blue where it turns away
  for (const [t, k, r, c] of [[3.6, 0.6, 190, '#b7d48c'], [0.6, 0.62, 230, '#8cc0ac'], [1.9, 0.7, 170, '#9ccb9c'], [5.2, 0.7, 150, '#c4dc98']])
    P.layer((g) => { const [x, y] = at(t - a, k); g.save(); g.beginPath(); rim.forEach((q) => g.lineTo(...q)); g.clip(); g.fillStyle = css(c); g.beginPath(); g.ellipse(x, y, r, r * 0.8, t, 0, 7); g.fill(); g.restore() }, { soft: 0.95, wide: 46, wob: 14, wobs: 60, dens: 0.3, pool: 0.7 })
  const A = Array.from({ length: n + 1 }, (_, i) => ((i + (i % n ? (R() - 0.5) * 0.5 : 0)) / n) * T)
  // One field between two veins, cut from the rim inward by the forks
  const field = (i, k0, trim = 0) => {
    const s = A[i], e = A[i + 1], p = [], mid = mix(s, e, 0.42 + R() * 0.16), cut = 0.5 + R() * 0.14, half = 0.0085
    const side = (t, k, by) => at(t + (by * 0.011) / k ** 0.7, k)
    for (const k of [k0, 0.3, 0.5, 0.7, 0.86, 0.975 - trim]) if (k >= k0) p.push(side(s, k, 1))
    const q = mix(s, mid, 0.5), z = mix(mid, e, 0.5)
    for (const [t, c] of [[q, 0.8 + R() * 0.08], [mid, cut], [z, 0.8 + R() * 0.08]]) p.push(at(mix(s, t, 0.98) - half * 1.5, 0.975 - trim), at(t - half, 0.97 - trim), at(t, c), at(t + half, 0.97 - trim))
    for (const k of [0.975 - trim, 0.86, 0.7, 0.5, 0.3, k0]) if (k >= k0) p.push(side(e, k, -1))
    return p
  }
  const tones = ['#a4cda2', '#93c3a8', '#b4d394', '#8abda5']
  for (const q of [0, 1]) P.layer((g) => { for (let i = q; i < n; i += 2) poly(g, field(i, 0.1 + R() * 0.05), tones[(i * 3 + sd) % 4]) }, { wob: 2, wobs: 26, edge: 0.7, pool: 0.75, dens: 0.42, wide: 16, soft: 0.08, bleed: 0.6, gran: 0.9 })
  P.layer((g) => { for (let i = 0; i < n; i++) if (R() < 0.7) poly(g, field(i, 0.4 + R() * 0.2, 0.03), '#6fa893') }, { wob: 5, wobs: 30, soft: 0.6, wide: 22, dens: 0.16, pool: 1, edge: 0.4 })
  // Fine cross veins, lifted out of the wash: they join each vein to its forks
  P.gouache((g) => { for (let i = 0; i < n; i++) for (let j = 0; j < 9; j++) {
    const k = 0.24 + j * 0.076 + R() * 0.03, m = mix(A[i], A[i + 1], 0.5)
    for (const e of [A[i], A[i + 1]]) if (R() < 0.85) brush(g, curve([at(mix(e, m, 0.04), k), at(mix(e, m, 0.5), k + 0.045), at(mix(e, m, 0.98), k + 0.07 + R() * 0.03)], 8), (t) => 1.5 - 0.9 * t, '#d5e6bb')
  } }, { wob: 2, wobs: 20, dens: 0.34, dry: 0.5, r: 0.9 })
  P.finish()
  return [rim]
}
function leaf(g, [x, y, r, a, sd, q = 1]) {
  const z = 2.5, k = r / 400, s = canvas(1440 * z, 900 * z), m = wide(s, a, sd), c = lift(s, m), h = c.getContext('2d')
  // No color outside the rim
  h.globalCompositeOperation = 'destination-in'; h.filter = `blur(${z * 0.8}px)`; h.scale(z, z); h.lineWidth = 3
  h.beginPath(); m[0].forEach((p) => h.lineTo(...p)); h.closePath(); h.fill()
  g.save(); g.imageSmoothingQuality = 'high'; g.translate(x, y); g.scale(k, k * q); g.drawImage(c, -720, -450, 1440, 900); g.restore()
}

// A dragonfly in the air: [x, y, wingspan, turn]. Its shadow lies on the water, apart from it.
function dragonfly(g, [x, y, size, turn]) {
  const z = 2, s = canvas(1440 * z, 900 * z), P = painter(s); seed(2)
  const wings = [[1, -0.3, 300, 58], [1, 0.2, 270, 76], [-1, -0.22, 298, 58], [-1, 0.28, 266, 76]].map(([side, a, len, w]) => {
    const at = (t, o) => { const l = -34 * t * t + o; return [720 + side * (8 + Math.cos(a) * t * len - Math.sin(a) * l), 330 + Math.sin(a) * t * len + Math.cos(a) * l] }
    const v = (t) => w * Math.sin(Math.PI * t ** 0.75) ** 0.7, T = Array.from({ length: 25 }, (_, i) => i / 24)
    return { at, v, front: T.map((t) => at(t, -v(t) * 0.25)), back: T.map((t) => at(t, v(t))).reverse() }
  })
  const line = (g, p, w, c = '#b9786c') => brush(g, p, (t) => w * (1 - 0.6 * t), c)
  P.layer((g) => wings.forEach((w) => poly(g, w.front.concat(w.back), '#f6dfd8')), { wob: 3, edge: 1.7, dens: 0.7, pool: 0.9, wide: 14 })
  P.layer((g) => wings.forEach(({ at, v, front }) => {
    line(g, front, 3)
    for (const q of [0.2, 0.5, 0.78]) line(g, Array.from({ length: 16 }, (_, i) => { const t = 0.03 + i * 0.058; return at(t, v(t) * q) }), 1.2)
    for (let t = 0.14; t < 0.92; t += 0.055 + R() * 0.03) line(g, [at(t, -v(t) * 0.2), at(t + 0.02, v(t) * 0.45), at(t + 0.015, v(t) * 0.9)], 0.8)
    line(g, [at(0.83, -v(0.83) * 0.1), at(0.91, -v(0.91) * 0.1)], 6, '#a8392b')
  }), { wob: 1.4, dens: 0.75, dry: 0.3, r: 1, edge: 0.2 })
  const body = curve([[720, 300], [720, 360], [727, 470], [716, 580], [690, 680]], 14)
  P.layer((g) => {
    brush(g, body, (t) => (t < 0.24 ? 7 + 9 * Math.sin((t / 0.24) * Math.PI) : 7 - 1.5 * t), '#e2573f')
    g.fillStyle = css('#8c2f2c'); for (const d of [-9, 9]) { g.beginPath(); g.arc(720 + d, 292, 11, 0, 7); g.fill() }
  }, { wob: 2, edge: 0.8, dens: 0.95, pool: 0.9 })
  P.layer((g) => { for (let i = 18; i < 56; i += 5) { const [a, b] = [body[i], body[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l * 7, (b[0] - a[0]) / l * 7]; line(g, [[a[0] - n[0], a[1] - n[1]], [a[0] + n[0], a[1] + n[1]]], 1.8, '#8c2f2c') } }, { wob: 1, r: 0.8, dens: 0.8 })
  P.finish()
  const k = size / 600, put = (sheet, dx, dy) => { g.save(); g.imageSmoothingQuality = 'high'; g.translate(x + dx, y + dy); g.rotate(turn); g.scale(k, k); g.drawImage(sheet, -720, -400, 1440, 900); g.restore() }
  const c = lift(s, [], 6), m = lift(s), h = m.getContext('2d')
  h.globalCompositeOperation = 'source-in'; h.fillStyle = '#6f9bd8'; h.fillRect(0, 0, m.width, m.height)
  g.save(); g.globalAlpha = 0.45; g.filter = `blur(${2.4 * g.getTransform().a}px)`; put(m, -size * 0.16, size * 0.4); g.restore()
  put(c, 0, 0)
}

// Washes, each between two colors, and strokes
const SKY = ['#e4eff7', '#d6e6f4'], POND = ['#dff0ed', '#dbe9f3'], PALE = ['#ecf4fa', '#e4f0f3']
const RIPPLE = '#c4dcf1', DEEP = '#a9cbea'

// Each scene: its size, pools, strokes, drops, the koi and its path, the leaves over it,
// and a dragonfly.
// `k` is pixels per unit. The names that end in -s are for phones: another crop, not a smaller copy.
const SCENES = {
  // A big koi comes down out of the corner and levels out toward the opening sentence
  work: { size: [800, 900], k: 2, seed: 3, pools: [
    { at: loop([[900, 50], [700, 56], [560, 130], [430, 235], [250, 330], [100, 420], [50, 530], [150, 625], [330, 640], [520, 570], [700, 500], [900, 450]]), tint: SKY, lost: [[330, 660, 150], [560, 110, 110]] },
    { at: loop([[900, 330], [710, 400], [500, 540], [400, 670], [500, 790], [690, 830], [900, 780]]), tint: POND, lost: [[720, 850, 230], [390, 640, 80]] },
    { at: loop([[900, 180], [790, 220], [700, 340], [760, 450], [900, 470]]), tint: PALE, lost: [[760, 460, 90]] },
  ], strokes: [
    [[[470, 725], [590, 715], [720, 640], [820, 520]], 17, DEEP],
  ], drops: [[70, 660, 5], [48, 632, 2.6]], koi: ['red', [[118, 492], [226, 498], [388, 455], [540, 350], [622, 215]], { tail: 0.25 }] },
  'work-s': { size: [780, 480], k: 1.7, seed: 3, pools: [
    { at: loop([[880, 50], [680, 50], [520, 90], [360, 190], [180, 250], [50, 330], [70, 430], [260, 440], [460, 420], [660, 360], [880, 320]]), tint: SKY, lost: [[270, 440, 120], [500, 90, 90]] },
    { at: loop([[880, 210], [680, 260], [500, 350], [560, 430], [720, 430], [880, 400]]), tint: POND, lost: [[640, 440, 140]] },
  ], strokes: [[[[560, 400], [660, 380], [770, 300]], 13, DEEP]], drops: [], koi: ['red', [[92, 325], [192, 335], [330, 305], [458, 232], [540, 145]], { tail: 0.25 }] },
  // The stream crosses the page before Papers. The gold koi goes with it, down toward the list.
  // The lower part shows only at the right, so on wide windows it hangs beside the papers.
  papers: { size: [1440, 620], k: 8 / 3, seed: 6, pools: [
    { at: loop([[-120, 30], [200, 36], [480, 50], [760, 120], [1000, 190], [1240, 200], [1560, 230], [1560, 500], [1250, 500], [1050, 440], [900, 370], [700, 345], [480, 310], [250, 260], [-120, 250]]), tint: SKY, lost: [[760, 370, 130], [1000, 185, 130], [250, 270, 110], [330, 30, 150], [620, 80, 90]] },
    { at: loop([[1560, 300], [1240, 290], [1040, 340], [1060, 460], [1220, 560], [1560, 590]]), tint: POND, lost: [[1240, 590, 160], [1040, 330, 90]] },
  ], strokes: [
    [[[700, 185], [850, 225], [1010, 250], [1130, 240]], 15, RIPPLE], [[[800, 345], [920, 345], [1050, 400]], 13, DEEP],
  ], drops: [[905, 130, 4], [925, 116, 2.2]], koi: ['gold', [[645, 280], [560, 205], [440, 155], [320, 135], [215, 140]], { tail: -0.2, flip: -1 }],
  leaves: [[1375, 420, 160, 0.6, 3], [1150, 345, 58, 2.4, 7]] },
  'papers-s': { size: [780, 600], k: 1.7, seed: 6, pools: [
    { at: loop([[-120, 40], [200, 40], [450, 80], [650, 200], [900, 260], [900, 540], [650, 520], [430, 420], [200, 330], [-120, 270]]), tint: SKY, lost: [[430, 430, 120], [620, 180, 100]] },
    { at: loop([[900, 350], [640, 350], [480, 420], [560, 530], [900, 570]]), tint: POND, lost: [[560, 540, 120]] },
  ], strokes: [], drops: [], koi: ['gold', [[525, 335], [450, 245], [345, 190], [240, 170], [150, 180]], { tail: -0.2, flip: -1 }], leaves: [[740, 460, 125, 0.6, 3]] },
  // A stream runs in from the left edge and thins out to the right. The blue koi, as long as the red one,
  // swims with it, past a leaf that the window cuts, and a red dragonfly is over the open water ahead.
  // The water ends low at the left, just above the opening line.
  projects: { size: [1440, 240], k: 8 / 3, seed: 8, pools: [
    { at: loop([[-100, 34], [120, 30], [340, 42], [560, 34], [760, 48], [960, 58], [1140, 80], [1250, 106], [1130, 132], [930, 144], [760, 166], [600, 188], [400, 195], [200, 188], [60, 203], [-100, 202]]), tint: SKY, lost: [[340, 34, 90], [960, 54, 120], [1180, 114, 130], [760, 180, 90], [470, 200, 70]] },
    { at: loop([[-100, 136], [90, 134], [240, 158], [320, 183], [200, 200], [-100, 208]]), tint: POND, lost: [[300, 196, 80]] },
    { at: loop([[560, 76], [760, 86], [900, 100], [820, 142], [640, 160], [520, 126]]), tint: PALE, lost: [[880, 106, 80]] },
  ], strokes: [
    [[[610, 182], [740, 160], [900, 132], [1060, 118]], 9, DEEP],
  ], drops: [[1290, 118, 4], [1312, 110, 2.2]], koi: ['blue', [[606, 124], [510, 105], [398, 111], [290, 138], [196, 146]], { tail: 0.3, flip: -1 }],
  leaves: [[16, 106, 72, 1.2, 9]], fly: [714, 86, 94, 0.9] },
  'projects-s': { size: [780, 480], k: 1.7, seed: 8, pools: [
    { at: loop([[-100, 50], [120, 44], [330, 60], [540, 50], [690, 100], [735, 200], [690, 290], [540, 330], [420, 390], [260, 430], [90, 435], [-100, 430]]), tint: SKY, lost: [[330, 50, 110], [560, 340, 100]] },
    { at: loop([[-100, 270], [120, 290], [270, 340], [290, 410], [120, 440], [-100, 440]]), tint: POND, lost: [[280, 430, 110]] },
  ], strokes: [], drops: [], koi: ['blue', [[676, 200], [578, 176], [448, 194], [330, 268], [232, 352]], { tail: 0.45, flip: -1 }],
  leaves: [[24, 190, 92, 1.2, 9]], fly: [250, 118, 125, 0.6] },
}
export function scene(name) {
  const { size: [w, h], k, seed: sd, pools, strokes, drops, koi: fish, leaves: L = [], fly } = SCENES[name]
  const out = canvas(Math.round(w * k), Math.round(h * k)), g = out.getContext('2d')
  g.fillStyle = '#fff'; g.fillRect(0, 0, out.width, out.height)
  g.scale(k, k); seed(sd)
  const pool = water(w, h, k, pools)
  g.drawImage(pool, 0, 0, w, h)
  if (strokes.length) current(g, w, h, k, strokes, drops)
  koi(g, k, lift(pool, [], 14), ...fish)
  shade(g, L)
  for (const l of L) leaf(g, l)
  if (fly) dragonfly(g, fly)
  // Nothing ends in a straight cut at the bottom
  const fade = g.createLinearGradient(0, h - 34, 0, h - 2)
  fade.addColorStop(0, 'rgba(255, 255, 255, 0)'); fade.addColorStop(1, '#fff')
  g.fillStyle = fade; g.fillRect(0, h - 34, w, 34)
  return out
}
