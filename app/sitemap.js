import { site } from '../content/person.js'
import { getPosts } from '../lib/posts.js'

export const dynamic = 'force-static' // needed for the static export

export default function sitemap() {
  const posts = getPosts()
  return ['/', '/work/', '/projects/', ...(posts.length ? ['/writing/'] : []), ...posts.map((p) => `/writing/${p.slug}/`)].map((path) => ({ url: site + path }))
}
