import { site } from '../content/person.js'

export default function robots() {
  return { rules: { userAgent: '*', allow: '/' }, sitemap: `${site}/sitemap.xml` }
}
