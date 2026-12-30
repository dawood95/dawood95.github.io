'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

// Writing is hidden while there are no posts. Add ['/writing', 'Writing'] back to show it.
const pages = [['/work', 'Work'], ['/projects', 'Projects']]

export default function Nav() {
  const path = usePathname().replace(/\/$/, '')
  return (
    <nav>
      {pages.map(([href, label]) => (
        <Link key={href} href={href} aria-current={path === href ? 'page' : path.startsWith(href) || undefined}>{label}</Link>
      ))}
    </nav>
  )
}
