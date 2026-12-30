// Painted koi that swim. Each fish is one flat painting, stretched over a
// spine that follows its head, so the brush marks bend with the body.
const TAU = Math.PI * 2
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const turn = (a) => Math.atan2(Math.sin(a), Math.cos(a))

// Layout of the painting, in body lengths (nose to the root of the tail)
const NOSE = 18 / 560, SPAN = 780 / 560, HALF = 180 / 560
const JOINTS = 22, REACH = SPAN - NOSE // the spine also carries the tail fin
const ROWS = 44, COLS = 10

export function createKoi(x, y, a, length, seed) {
  const step = (length * REACH) / (JOINTS - 1)
  return {
    length, a, seed, speed: length * 0.2, beat: seed * 2, veer: 0,
    spine: Array.from({ length: JOINTS }, (_, k) => ({ x: x - Math.cos(a) * step * k, y: y - Math.sin(a) * step * k })),
  }
}

// One step of swimming toward `goal`. `pace` 1 is a calm swim, `shy` 1 is wide room for the others.
export function swim(fish, goal, others, dt, time, pace, back, shy) {
  const [head] = fish.spine, L = fish.length
  const want = Math.atan2(goal.y - head.y, goal.x - head.x) + 0.22 * Math.sin(time * 0.37 + fish.seed * 9)
  const { x, y, near } = avoid(fish, others)
  const steer = Math.atan2(Math.sin(want) + y * shy, Math.cos(want) + x * shy)
  // It turns in a wide arc, so a slow fish also turns slowly, and it eases in and out of the turn
  const rate = Math.min(0.5 + 0.35 * pace + 0.5 * Math.max(near, back), fish.speed / L / 0.6)
  fish.veer += (clamp(turn(steer - fish.a) * 1.4, -1, 1) * rate - fish.veer) * Math.min(1, dt * 4)
  fish.a += fish.veer * dt
  pace *= 1 - 0.3 * near
  const speed = L * 0.21 * pace * (1 + 0.2 * Math.sin(time * 0.6 + fish.seed * 5))
  fish.speed += (speed - fish.speed) * Math.min(1, dt * 1.6)
  fish.beat += dt * (1.3 + (fish.speed / L) * 9)
  const heading = fish.a + 0.13 * Math.sin(fish.beat)
  head.x += Math.cos(heading) * fish.speed * dt
  head.y += Math.sin(heading) * fish.speed * dt
  const step = (L * REACH) / (JOINTS - 1)
  let bend = fish.a + Math.PI // each joint follows the one before, and bends only a little
  for (let k = 1; k < JOINTS; k++) {
    const p = fish.spine[k - 1], q = fish.spine[k]
    const by = turn(Math.atan2(q.y - p.y, q.x - p.x) - bend), most = clamp(by, -0.12, 0.12)
    bend += by + (most - by) * Math.min(1, dt * 5)
    q.x = p.x + Math.cos(bend) * step
    q.y = p.y + Math.sin(bend) * step
  }
}

// Look a little ahead, and lean away from any body that is close
function avoid(fish, others) {
  const [head] = fish.spine, L = fish.length, cos = Math.cos(fish.a), sin = Math.sin(fish.a)
  let x = 0, y = 0, near = 0
  for (const other of others) for (let k = 0; k < JOINTS; k += 2) for (const reach of [0, 0.3]) {
    const p = other.spine[k]
    const dx = head.x + cos * L * reach - p.x, dy = head.y + sin * L * reach - p.y
    const d = Math.hypot(dx, dy) || 1
    const push = 1 - d / (L * 0.48)
    if (push <= 0) continue
    x += (dx / d) * push * 0.55
    y += (dy / d) * push * 0.55
    near = Math.max(near, push)
  }
  return { x, y, near }
}

// If two bodies still get too close, slide them apart softly
function part(a, b, dt) {
  const room = (a.length + b.length) * 0.115
  for (const p of a.spine) for (const q of b.spine) {
    const dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy) || 1
    if (d >= room) continue
    const s = ((room - d) / d) * Math.min(0.5, dt * 1.6)
    p.x += dx * s; p.y += dy * s
    q.x -= dx * s; q.y -= dy * s
  }
}

// Fill `out` with x, y, u, v for a triangle strip grid over the fish
function mesh(fish, out) {
  const { spine, length: L, beat } = fish
  const pts = spine.map((p, k) => {
    const a = spine[Math.max(0, k - 1)], b = spine[Math.min(JOINTS - 1, k + 1)]
    const l = Math.hypot(a.x - b.x, a.y - b.y) || 1
    const nx = (a.y - b.y) / l, ny = -(a.x - b.x) / l
    const w = Math.sin(beat - k * 0.3) * L * 0.055 * (k / JOINTS) ** 1.5 // the wave grows toward the tail
    return { x: p.x + nx * w, y: p.y + ny * w }
  })
  const at = (f) => {
    const k = clamp(Math.floor(f), 0, JOINTS - 2), t = f - k
    const [a, b, c, d] = [pts[Math.max(0, k - 1)], pts[k], pts[k + 1], pts[Math.min(JOINTS - 1, k + 2)]]
    const mixed = (i) => 0.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t * t * t)
    return [mixed('x'), mixed('y')]
  }
  let i = 0
  for (let r = 0; r <= ROWS; r++) {
    const s = (r / ROWS) * SPAN - NOSE // 0 at the nose
    const f = (s / REACH) * (JOINTS - 1)
    const p = at(Math.max(0, f)), q = at(Math.max(0, f) + 0.6), o = at(Math.max(0, f) - 0.6)
    const l = Math.hypot(o[0] - q[0], o[1] - q[1]) || 1
    const tx = (o[0] - q[0]) / l, ty = (o[1] - q[1]) / l
    const ahead = s < 0 ? -s * L : 0
    for (let c = 0; c <= COLS; c++) {
      const v = (c / COLS) * 2 - 1
      const side = Math.sign(v), out1 = Math.max(0, Math.abs(v) * HALF - 0.08) // how far out on a fin
      const flap = s < 0.6 ? Math.sin(beat * 0.55 + side * 0.5) : 0
      const wide = (Math.min(Math.abs(v) * HALF, 0.08) + out1 * (0.93 + 0.09 * flap)) * side * L
      const back = out1 * (0.12 + 0.16 * flap) * L
      out[i++] = p[0] + tx * (ahead - back) - ty * wide
      out[i++] = p[1] + ty * (ahead - back) + tx * wide
      out[i++] = 1 - r / ROWS
      out[i++] = (v + 1) / 2
    }
  }
}

const NOISE = `
float h(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }`
const VERT = `attribute vec4 a; uniform vec2 size, shift; varying vec2 uv, p;
void main(){ uv = a.zw; p = a.xy + shift; gl_Position = vec4(p.x / size.x * 2. - 1., 1. - p.y / size.y * 2., 0., 1.); }`
const FISH = `precision highp float; uniform sampler2D t; uniform float shade; varying vec2 uv, p;${NOISE}
void main(){
  if (shade < .5) { gl_FragColor = texture2D(t, uv); return; }
  float a = smoothstep(.12, .75, texture2D(t, uv, 3.5).a);
  a *= .3 + .3 * vn(p / 46.) + .12 * vn(p / 13.);
  gl_FragColor = vec4(vec3(.53, .67, .87) * a, a);
}`
const RING = `precision highp float; uniform vec4 ring; uniform float unit; varying vec2 uv, p;${NOISE}
void main(){
  vec2 d = (p - ring.xy) / unit;
  float r = length(d) + (vn(p / 21.) - .5) * .012, a = 0.;
  for (int i = 0; i < 3; i++) {
    float t = ring.z - float(i) * .38;
    if (t > 0. && t < 2.6) { float w = .0085 * (1. - t / 3.4); a += (1. - t / 2.6) * smoothstep(w, w * .45, abs(r - .02 - t * .085)); }
  }
  a *= .34 + .4 * vn(p / 17. + 5.);
  gl_FragColor = vec4(vec3(.47, .66, .86) * a, a);
}`

export function createRenderer(canvas, images) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true })
  if (!gl) return null
  const program = (frag) => {
    const p = gl.createProgram()
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]]) {
      const s = gl.createShader(type)
      gl.shaderSource(s, src)
      gl.compileShader(s)
      gl.attachShader(p, s)
    }
    gl.bindAttribLocation(p, 0, 'a')
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(p)); return null }
    const seen = {}
    return { p, at: (n) => (seen[n] ??= gl.getUniformLocation(p, n)) }
  }
  const fishy = program(FISH), ringy = program(RING)
  if (!fishy || !ringy) return null

  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
  const textures = images.map((image) => {
    // WebGL 1 needs a power of two for the blurred copies that the shadow uses
    const c = Object.assign(document.createElement('canvas'), { width: 2048, height: 1024 })
    c.getContext('2d').drawImage(image, 0, 0, 2048, 1024)
    const t = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    return t
  })
  const order = []
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const k = r * (COLS + 1) + c
    order.push(k, k + 1, k + COLS + 1, k + 1, k + COLS + 2, k + COLS + 1)
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(order), gl.STATIC_DRAW)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  const grid = new Float32Array((ROWS + 1) * (COLS + 1) * 4)

  return (w, h, unit, koi, ripples) => {
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.useProgram(ringy.p)
    gl.uniform2f(ringy.at('size'), w, h)
    gl.uniform1f(ringy.at('unit'), unit)
    for (const { x, y, age } of ripples) {
      const R = unit * 0.34
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([[-R, -R], [R, -R], [-R, R], [R, R]].flatMap(([a, b]) => [x + a, y + b, 0, 0])), gl.DYNAMIC_DRAW)
      gl.uniform4f(ringy.at('ring'), x, y, age, 0)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    gl.useProgram(fishy.p)
    gl.uniform2f(fishy.at('size'), w, h)
    for (const shade of [1, 0]) koi.forEach((fish, i) => {
      mesh(fish, grid)
      gl.bufferData(gl.ARRAY_BUFFER, grid, gl.DYNAMIC_DRAW)
      gl.bindTexture(gl.TEXTURE_2D, textures[i])
      gl.uniform1f(fishy.at('shade'), shade)
      gl.uniform2f(fishy.at('shift'), shade * fish.length * 0.05, shade * fish.length * 0.1)
      gl.drawElements(gl.TRIANGLES, order.length, gl.UNSIGNED_SHORT, 0)
    })
  }
}

// The koi circle the lotus, spread evenly, and come to look at a touch.
const SIZES = [0.345, 0.32, 0.325] // red, blue, gold
const BANK = 0.33 // how far from the middle they like to go
export function createPond() {
  let x, y, unit, koi, time = 0, visit = null, ripples = []
  const path = (i, a) => {
    const k = 1 + 0.09 * Math.sin(time * 0.13 + i * 2.1)
    return { x: x + Math.cos(a) * unit * 0.335 * k, y: y + Math.sin(a) * unit * 0.3 * k }
  }
  const pond = {
    get koi() { return koi },
    get ripples() { return ripples },
    place(cx, cy, across) {
      x = cx; y = cy; unit = across; visit = null; ripples = []
      koi = SIZES.map((size, i) => {
        const a = -1.75 - (i * TAU) / SIZES.length
        const p = path(i, a), q = path(i, a - 0.1)
        return createKoi(p.x, p.y, Math.atan2(q.y - p.y, q.x - p.x), unit * size, i)
      })
      for (let i = 0; i < 480; i++) pond.step(1 / 60)
    },
    // The page changed size: keep the same picture, at the new place and scale
    resize(cx, cy, across) {
      const k = across / unit
      const move = (p) => { p.x = cx + (p.x - x) * k; p.y = cy + (p.y - y) * k }
      for (const fish of koi) { fish.spine.forEach(move); fish.length *= k; fish.speed *= k }
      ripples.forEach(move)
      if (visit) move(visit)
      x = cx; y = cy; unit = across
    },
    touch(tx, ty) {
      ripples = [...ripples.slice(-3), { x: tx, y: ty, age: 0 }]
      visit = { x: tx, y: ty, until: time + 6 }
    },
    step(dt) {
      time += dt
      if (visit && time > visit.until) visit = null
      const angle = koi.map(({ spine: [p] }) => Math.atan2((p.y - y) / 0.3, (p.x - x) / 0.335))
      koi.forEach((fish, i) => {
        const [head] = fish.spine
        // Speed up or slow down to keep an even gap to the next fish
        const gap = Math.min(...angle.filter((_, j) => j !== i).map((b) => (angle[i] - b + TAU * 2) % TAU))
        let goal = path(i, angle[i] - 0.35), pace = 1 + 0.35 * clamp(gap - TAU / koi.length, -1, 1)
        if (visit) {
          // Each comes to its own side of the touch
          const spot = { x: visit.x + Math.cos(i * 2.1) * unit * 0.15 - x, y: visit.y + Math.sin(i * 2.1) * unit * 0.15 - y }
          const fit = Math.min(1, (unit * 0.32) / Math.hypot(spot.x, spot.y))
          spot.x = x + spot.x * fit
          spot.y = y + spot.y * fit
          const d = Math.hypot(spot.x - head.x, spot.y - head.y) / fish.length, side = i % 2 ? 1 : -1
          if (d > 0.5) { goal = spot; pace = d > 0.9 ? 2.3 : 1.3 }
          else goal = { x: head.x + Math.cos(fish.a + side) * 90, y: head.y + Math.sin(fish.a + side) * 90 }
        }
        // Near the bank, turn along it, to whichever side is easier, and back in
        const nose = { x: head.x + Math.cos(fish.a) * fish.length * 0.6, y: head.y + Math.sin(fish.a) * fish.length * 0.6 }
        const back = clamp((Math.hypot(nose.x - x, nose.y - y) / unit - BANK) / 0.07, 0, 1)
        if (back) {
          const at = Math.atan2(head.y - y, head.x - x), way = Math.sin(fish.a - at) > 0 ? 1 : -1
          goal = { x: goal.x + (x + Math.cos(at + way * 1.3) * unit * 0.2 - goal.x) * back, y: goal.y + (y + Math.sin(at + way * 1.3) * unit * 0.2 - goal.y) * back }
          pace = Math.min(pace, 2.3 - back)
        }
        // Inside the lane, the others would hold it under the lotus: be bold until it is out again
        const inside = clamp(2 - 2 * Math.hypot((head.x - x) / 0.335, (head.y - y) / 0.3) / unit, 0, 1)
        swim(fish, goal, koi.filter((other) => other !== fish), dt, time, pace, back, visit ? 1 : 1 - 0.8 * inside)
      })
      koi.forEach((fish, i) => koi.slice(i + 1).forEach((other) => part(fish, other, dt)))
      for (const r of ripples) r.age += dt
      ripples = ripples.filter((r) => r.age < 3.4)
    },
  }
  return pond
}
