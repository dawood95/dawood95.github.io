// Checks the site in a real browser before a commit. Start the dev server first, then run:
//   npm run check                         (against http://localhost:3000)
//   BASE=http://localhost:3001 npm run check
// It prints one line per problem and saves screenshots in .check/ for a visual review.
// The exit code is 1 if there is a problem.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const BASE = process.env.BASE ?? 'http://localhost:3000'
const OUT = path.resolve('.check')
const WIDTHS = [1440, 1100, 800, 390, 360]
const MEASURE = 44 * 16 + 8 // widest paragraph, in px: 44rem and some rounding

// playwright-core and a Chromium are not dependencies of the site. Use the ones on this machine.
async function browser() {
  let pw
  try { pw = await import('playwright-core') } catch {
    const npx = path.join(os.homedir(), '.npm/_npx')
    const found = fs.existsSync(npx) && fs.readdirSync(npx).map((d) => path.join(npx, d, 'node_modules/playwright-core/index.mjs')).find(fs.existsSync)
    if (!found) throw new Error('playwright-core is missing. Run: npx -y playwright-core install chromium-headless-shell')
    pw = await import(found)
  }
  const cache = path.join(os.homedir(), 'Library/Caches/ms-playwright')
  const shell = fs.existsSync(cache) && fs.readdirSync(cache).filter((d) => d.startsWith('chromium_headless_shell')).sort().reverse()
    .map((d) => path.join(cache, d, 'chrome-headless-shell-mac-arm64/chrome-headless-shell')).find(fs.existsSync)
  const executablePath = process.env.CHROME ?? shell ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  return (pw.chromium ?? pw.default.chromium).launch({ executablePath, args: ['--use-angle=metal', '--enable-gpu'] })
}

const problems = []
const fail = (where, what) => { problems.push(`${where}: ${what}`); console.log(`✗ ${where}: ${what}`) }

const b = await browser()
fs.mkdirSync(OUT, { recursive: true })

// Home, every page in the menu, and every post on the Writing page if the menu shows it
const probe = await b.newPage()
await probe.goto(BASE + '/')
const menu = await probe.$$eval('.bar nav a', (as) => as.map((a) => new URL(a.href).pathname.replace(/\/?$/, '/')))
let posts = []
if (menu.includes('/writing/')) {
  await probe.goto(BASE + '/writing/')
  posts = await probe.$$eval('.posts a[href^="/writing/"]', (as) => [...new Set(as.map((a) => new URL(a.href).pathname))])
}
await probe.close()
const PAGES = ['/', ...menu, ...posts]

const navTop = {} // width -> the top of the menu on the first page
for (const w of WIDTHS) {
  for (const url of PAGES) {
    const where = `${url} @${w}`
    const p = await b.newPage({ viewport: { width: w, height: 900 } })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (m) => { if (m.type() === 'error' || /webgl/i.test(m.text())) errors.push(m.text()) })
    await p.goto(BASE + url, { waitUntil: 'networkidle' })
    // Scroll through, so lazy images and clips load
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)) } scrollTo(0, 0) })
    await p.waitForTimeout(600)
    const r = await p.evaluate((MEASURE) => {
      const box = (e) => e.getBoundingClientRect()
      const nav = document.querySelector('.bar nav')
      const wide = [...document.querySelectorAll('.page p')].filter((e) => box(e).width > MEASURE && !e.closest('figure'))
      const broken = [...document.querySelectorAll('img')].filter((i) => i.complete && i.naturalWidth === 0 && getComputedStyle(i).display !== 'none').map((i) => i.src)
      const shrunk = [...document.querySelectorAll('.scene')].filter((e) => Math.abs(e.offsetWidth - e.querySelector('img').offsetWidth) > 1).length
      const unsized = [...document.querySelectorAll('.prose img')].filter((i) => !i.getAttribute('width') || !i.getAttribute('height')).map((i) => i.src)
      const noAlt = [...document.querySelectorAll('img:not([alt])')].map((i) => i.src)
      const small = [...document.querySelectorAll('.bar a, .back')].filter((a) => getComputedStyle(a).visibility !== 'hidden' && box(a).height < 24).map((a) => a.textContent)
      return {
        overflow: document.documentElement.scrollWidth - innerWidth,
        navTop: Math.round(box(nav).top),
        katex: document.querySelectorAll('.katex-error').length,
        wide: wide.length, broken, shrunk, unsized, noAlt, small,
      }
    }, MEASURE)
    if (r.overflow > 0) fail(where, `scrolls sideways by ${r.overflow}px`)
    if (r.shrunk) fail(where, 'a painting does not fill its box')
    navTop[w] ??= r.navTop
    if (r.navTop !== navTop[w]) fail(where, `menu top is ${r.navTop}px, on ${PAGES[0]} it is ${navTop[w]}px`)
    if (r.katex) fail(where, `${r.katex} math errors`)
    if (r.wide) fail(where, `${r.wide} paragraphs wider than 44rem`)
    for (const s of r.broken) fail(where, `image does not load: ${s}`)
    for (const s of r.unsized) fail(where, `post image has no width and height: ${s}`)
    for (const s of r.noAlt) fail(where, `image has no alt: ${s}`)
    for (const s of r.small) fail(where, `link "${s}" is under 24px tall`)
    for (const e of [...new Set(errors)]) fail(where, `console: ${e.slice(0, 160)}`)
    await p.screenshot({ path: path.join(OUT, `${url.replace(/\//g, '_') || '_'}${w}.png`), fullPage: true })
    await p.close()
  }
}

// The pond on Home moves, and moves again after the browser drops and restores its WebGL context
{
  const p = await b.newPage({ viewport: { width: 1288, height: 800 } })
  await p.goto(BASE + '/'); await p.waitForTimeout(2500)
  const moving = async () => { const a = await p.screenshot(); await p.waitForTimeout(1200); return !a.equals(await p.screenshot()) }
  if (!(await moving())) fail('/ pond', 'the fish do not move')
  const lost = await p.evaluate(() => { const x = document.querySelector('.pond canvas')?.getContext('webgl')?.getExtension('WEBGL_lose_context'); x?.loseContext(); window.__lose = x; return !!x })
  if (lost) {
    await p.waitForTimeout(500)
    await p.evaluate(() => window.__lose.restoreContext()); await p.waitForTimeout(1500)
    if (!(await moving())) fail('/ pond', 'the fish do not move again after a WebGL context loss')
  }
  await p.close()
}

await b.close()
console.log(problems.length ? `\n${problems.length} problems. Screenshots are in .check/` : `No problems in ${PAGES.length} pages at ${WIDTHS.length} widths. Screenshots are in .check/ for the visual review.`)
process.exit(problems.length ? 1 : 0)
