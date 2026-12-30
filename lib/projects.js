import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkRehype from 'remark-rehype'
import rehypeStringify from 'rehype-stringify'

// One Markdown file per project in content/projects. See content/projects/_template.md.
const dir = path.join(process.cwd(), 'content/projects')
const dev = process.env.NODE_ENV === 'development'

const toHtml = (markdown) => String(unified().use(remarkParse).use(remarkRehype).use(rehypeStringify).processSync(markdown))

export function getProjects() {
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir)
    .filter((f) => f.endsWith('.md') && !f.startsWith('_'))
    .map((file) => {
      const { data, content } = matter(fs.readFileSync(path.join(dir, file), 'utf8'))
      const name = file.slice(0, -3)
      if (!data.title || !data.year || !data.alt || !(data.clip || data.image)) throw new Error(`content/projects/${file} needs a title, a year, a clip or an image, and alt text`)
      return {
        name, title: data.title, html: toHtml(content), year: data.year, order: data.order ?? 0, clip: data.clip, image: data.image, alt: data.alt,
        draft: !!data.draft, links: Object.entries(data.links ?? {}),
      }
    })
    .filter((p) => dev || !p.draft)
    .sort((a, b) => b.year - a.year || a.order - b.order || a.name.localeCompare(b.name))
}
