import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import remarkRehype from 'remark-rehype'
import rehypeKatex from 'rehype-katex'
import rehypeStringify from 'rehype-stringify'

const dir = path.join(process.cwd(), 'content/writing')
const dev = process.env.NODE_ENV === 'development'

// A date can be a full date or only a year, such as `date: 2020`
const year = (d) => (/^\d{4}$/.test(String(d)) ? String(d) : null)

// Newest first. Drafts show only in `npm run dev`. Files that start with _ are never posts.
export function getPosts() {
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir)
    .filter((f) => f.endsWith('.md') && !f.startsWith('_'))
    .map((file) => {
      const { data, content } = matter(fs.readFileSync(path.join(dir, file), 'utf8'))
      if (!data.title || !data.date) throw new Error(`content/writing/${file} needs a title and a date`)
      return { slug: file.slice(0, -3), title: data.title, summary: data.summary, art: data.art, draft: !!data.draft, date: year(data.date) ?? new Date(data.date).toISOString().slice(0, 10), content }
    })
    .filter((p) => dev || !p.draft)
    .sort((a, b) => b.date.localeCompare(a.date))
}

export async function toHtml(markdown) {
  const file = await unified()
    .use(remarkParse).use(remarkGfm).use(remarkMath)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeKatex)
    .use(rehypeFigures)
    .use(rehypeStringify, { allowDangerousHtml: true })
    .process(markdown)
  return String(file)
}

export function formatDate(iso) {
  if (year(iso)) return iso
  return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })
}

// The pixel size of a PNG, JPEG or WebP file, or null
function imageSize(file) {
  let b
  try { b = fs.readFileSync(file) } catch { return null }
  if (b.toString('ascii', 1, 4) === 'PNG') return [b.readUInt32BE(16), b.readUInt32BE(20)]
  if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
    const kind = b.toString('ascii', 12, 16)
    if (kind === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)]
    if (kind === 'VP8L') { const n = b.readUInt32LE(21); return [1 + (n & 0x3fff), 1 + ((n >> 14) & 0x3fff)] }
    if (kind === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]
  }
  if (b[0] === 0xff && b[1] === 0xd8) {
    for (let i = 2; i < b.length - 9;) {
      const marker = b[i + 1], length = b.readUInt16BE(i + 2)
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]
      i += 2 + length
    }
  }
  return null
}

// An image alone in a paragraph becomes a figure. The image title, as in
// ![alt](/media/x.webp "Caption"), becomes its caption. Large images get the
// wide track of the post. Width and height keep the page from jumping as it loads.
const WIDE = 1000 // pixels
function rehypeFigures() {
  const walk = (node) => {
    node.children?.forEach((child, i) => {
      const kids = child.children?.filter((k) => !(k.type === 'text' && !k.value.trim()))
      if (child.tagName === 'p' && kids?.length === 1 && kids[0].tagName === 'img') {
        const img = kids[0], { src, title } = img.properties
        const size = src?.startsWith('/') ? imageSize(path.join(process.cwd(), 'public', src)) : null
        delete img.properties.title
        Object.assign(img.properties, { loading: 'lazy', decoding: 'async' }, size && { width: size[0], height: size[1] })
        const caption = title ? [{ type: 'element', tagName: 'figcaption', properties: {}, children: [{ type: 'text', value: title }] }] : []
        node.children[i] = { type: 'element', tagName: 'figure', properties: size?.[0] >= WIDE ? { className: ['wide'] } : {}, children: [img, ...caption] }
      } else walk(child)
    })
  }
  return walk
}
