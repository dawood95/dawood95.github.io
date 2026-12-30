import Link from 'next/link'
import Nav from '../components/Nav.js'
import Visits from '../components/Visits.js'
import { site } from '../content/person.js'
import { sans, serif } from './fonts.js'
import './globals.css'

const description = 'Applied AI researcher and generalist engineer. I love taking challenging, research-heavy problems from hypothesis all the way to product.'

export const metadata = {
  metadataBase: new URL(site),
  title: { default: 'Sheik Dawood | Applied AI researcher', template: '%s | Sheik Dawood' },
  description,
  verification: { google: 'ragK_2q-KQdtdf-K5RLwqBe1WHk6TzMBo9_Jj7ZltOQ' }, // Google Search Console. Keep it, or the site loses its verification
  alternates: { canonical: './' }, // each page's own address
  openGraph: { siteName: 'Sheik Dawood', url: './', images: ['/media/share.jpg'] }, // the title and description come from the page
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`}>
      <body>
        <header className="bar">
          <Link href="/">Sheik Dawood</Link>
          <Nav />
        </header>
        {children}
        {process.env.NODE_ENV === 'production' && <Visits />}
      </body>
    </html>
  )
}
