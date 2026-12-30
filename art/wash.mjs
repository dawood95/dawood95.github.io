// Turns flat colour drawings into watercolor with one WebGL pass.
// Colour is handled as optical density (-log), as real pigment on paper.

const VERT = `attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`

const FRAG = `
precision highp float;
uniform sampler2D land, stone;
uniform vec2 size;     // scene size in units
uniform float px;      // device pixels per unit
float h(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * vn(p); p = p * 2.03 + 17.; a *= .5; } return s / .9375; }
vec3 dens(sampler2D t, vec2 p){ return -log(clamp(texture2D(t, vec2(p.x, p.y) / size).rgb, .03, 1.)); }

vec3 wash(sampler2D t, vec2 p, float r){
  vec3 s = vec3(0.);
  for (int i = 0; i < 10; i++) { float a = float(i) * 2.39996, q = sqrt((float(i) + .5) / 10.) * r; s += dens(t, p + q * vec2(cos(a), sin(a))); }
  return s / 10.;
}

void main(){
  vec2 p = vec2(gl_FragCoord.x, size.y * px - gl_FragCoord.y) / px;
  vec2 slow = vec2(fbm(p / 46.), fbm(p / 46. + 91.)) - .5;
  vec2 fast = vec2(vn(p / 5.), vn(p / 5. + 37.)) - .5;
  float paper = .55 * vn(p * .85) + .45 * vn(p * 1.9 + 9.);
  float pool = fbm(p / 58. + 5.), pool2 = fbm(p / 17. + 40.);

  // Land: very wet. Loose edges, big pools of pigment.
  vec2 q = p + slow * 34. + fast * 3.;
  vec3 l = dens(land, q), lb = wash(land, q, 9.);
  vec3 L = mix(lb, l, .55) + max(l - lb, 0.) * 1.1;
  L *= mix(.55, 1.4, smoothstep(.2, .8, pool)) * mix(.8, 1.2, pool2);

  // Stone: drier. Small wobble, pigment gathered at the edges.
  vec2 e = p + slow * 6. + fast * 1.5;
  vec3 s = dens(stone, e), sb = wash(stone, e, 3.2), sw = wash(stone, e, 13.);
  vec3 S = mix(sb, s, .7) + max(s - sb, 0.) * 1.25 + max(s - sw, 0.) * .3;
  S *= mix(.62, 1.42, smoothstep(.22, .78, .6 * pool + .4 * pool2));
  S += sw * .07;

  // Stone covers most of the land behind it.
  float cover = smoothstep(.03, .22, max(sb.b, sb.r));
  vec3 D = L * (1. - .82 * cover) + S;
  D *= 1. + (paper - .5) * .55;
  // Fade at the sheet's sides and top
  D *= smoothstep(0., 40., p.y) * smoothstep(0., 30., size.y - p.y);
  gl_FragColor = vec4(exp(-D), 1.);
}`

export function createPainter(canvas) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: true })
  if (!gl) return null
  const prog = gl.createProgram()
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const sh = gl.createShader(type)
    gl.shaderSource(sh, src)
    gl.compileShader(sh)
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(sh))
      return null
    }
    gl.attachShader(prog, sh)
  }
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.bindAttribLocation(prog, 0, 'a')
  gl.vertexAttribPointer(gl.getAttribLocation(prog, 'a'), 2, gl.FLOAT, false, 0, 0)
  const at = (n) => gl.getUniformLocation(prog, n)
  ;['land', 'stone'].forEach((name, i) => {
    gl.activeTexture(gl.TEXTURE0 + i)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]])
      gl.texParameteri(gl.TEXTURE_2D, k, v)
    gl.uniform1i(at(name), i)
  })
  const upload = (unit, source) => {
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
  }
  return {
    land: (c) => upload(0, c),
    paint(stone, scene, px) {
      upload(1, stone)
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(at('size'), scene.w, scene.h)
      gl.uniform1f(at('px'), px)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
  }
}
