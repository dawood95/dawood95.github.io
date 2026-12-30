import Link from 'next/link'
import { notFound } from 'next/navigation'
import Koi from '../../components/Koi.js'
import { formatDate, getPosts } from '../../lib/posts.js'

export const metadata = { title: 'Writing' }

export default function Writing() {
  const posts = getPosts()
  if (!posts.length) notFound() // hidden while there are no posts; see components/Nav.js
  // Group by year. Posts come newest first, so the years do too.
  const years = []
  for (const p of posts) {
    const year = p.date.slice(0, 4)
    if (years.at(-1)?.[0] === year) years.at(-1)[1].push(p)
    else years.push([year, [p]])
  }
  return (
    <main className="page writing">
      <h1 className="hidden">Writing</h1>
      <Koi color="gold" />
      {years.map(([year, list]) => (
        <section key={year} className="year">
          <h2>{year}</h2>
          <ul className="posts">
            {list.map((p) => (
              <li key={p.slug}>
                <h3><Link href={`/writing/${p.slug}`}>{p.title}</Link></h3>
                {p.summary && <p>{p.summary}</p>}
                <time dateTime={p.date}>{formatDate(p.date)}{p.draft && ' (draft)'}</time>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  )
}
