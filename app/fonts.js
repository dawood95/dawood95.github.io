import { IBM_Plex_Sans, Merriweather } from 'next/font/google'

export const serif = Merriweather({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--serif',
})

export const sans = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500'],
  style: ['normal', 'italic'],
  variable: '--sans',
})
