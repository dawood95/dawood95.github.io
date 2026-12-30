'use client'
import Script from 'next/script'
import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'

// Visit counts, without cookies: https://dawood95.goatcounter.com. The script counts the first page by itself.
// The menu changes pages without a new load, so those are counted here.
export default function Visits() {
  const path = usePathname(), last = useRef(path)
  useEffect(() => {
    if (last.current === path) return
    last.current = path
    const t = setTimeout(() => window.goatcounter?.count?.({ path }), 100) // by then the page has its new title
    return () => clearTimeout(t)
  }, [path])
  return <Script src="https://gc.zgo.at/count.js" data-goatcounter="https://dawood95.goatcounter.com/count" />
}
