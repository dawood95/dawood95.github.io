'use client'
import { useEffect, useRef } from 'react'

// A silent looping clip. It plays only while on screen.
// With reduced motion, the visitor gets controls instead.
export default function Loop({ name, label }) {
  const ref = useRef(null)
  useEffect(() => {
    const v = ref.current
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      v.controls = true
      return
    }
    const seen = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()))
    seen.observe(v)
    return () => seen.disconnect()
  }, [])
  return (
    <video ref={ref} src={`/media/${name}.mp4`} poster={`/media/${name}.webp`} aria-label={label}
      style={{ backgroundImage: `url(/media/${name}.webp)` }} // some browsers drop the poster before the first frame arrives
      muted loop playsInline preload="none" />
  )
}
