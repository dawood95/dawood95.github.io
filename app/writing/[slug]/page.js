import Link from 'next/link'
import { notFound } from 'next/navigation'
import { formatDate, getPosts, toHtml } from '../../../lib/posts.js'

// Static export fails on an empty list, so it gets one path that is a 404.
export function generateStaticParams() {
  const posts = getPosts()
  return posts.length ? posts.map(({ slug }) => ({ slug })) : [{ slug: 'none' }]
}

const find = (slug) => getPosts().find((p) => p.slug === slug)

export async function generateMetadata({ params }) {
  const post = find((await params).slug)
  return post ? { title: post.title, description: post.summary } : {}
}

export default async function Post({ params }) {
  const post = find((await params).slug)
  if (!post) notFound()
  return (
    <article className="page post">
      <header className="post-head">
        <div className="post-title">
          <Link className="back" href="/writing/" aria-label="Back to Writing">←</Link>
          <h1>{post.title}</h1>
          <time dateTime={post.date}>{formatDate(post.date)}</time>
        </div>
        {/* A painting beside the title: the gold koi, or the post's own with `art:` in its front matter */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="post-art" src={`/media/${post.art ?? 'title-gold'}.webp`} alt="" />
      </header>
      <div className="prose" dangerouslySetInnerHTML={{ __html: await toHtml(post.content) }} />
    </article>
  )
}
