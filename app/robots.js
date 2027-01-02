import { site } from '../content/person.js'

export const dynamic = 'force-static' // needed for the static export

export default function robots() {
  return { rules: { userAgent: '*', allow: '/' }, sitemap: `${site}/sitemap.xml` }
}
