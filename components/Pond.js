'use client'
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from 'react'
import { createPond, createRenderer } from '../lib/pond.mjs'

const load = (src) => new Promise((resolve, reject) => {
  const image = new Image()
  image.onload = () => resolve(image)
  image.onerror = reject
  image.src = src
})

export default function Pond() {
  const box = useRef(null)
  const lotus = useRef(null)
  const [live, setLive] = useState(false) // until then, a still painting of the same moment

  useEffect(() => {
    const el = box.current
    // Each mount gets its own canvas, and gives its WebGL context back on unmount. Browsers allow
    // only a few live contexts per process, and drop the oldest one past that.
    const canvas = document.createElement('canvas')
    canvas.style.visibility = 'hidden'
    el.insertBefore(canvas, lotus.current)
    const show = (on) => { canvas.style.visibility = on ? 'visible' : 'hidden'; setLive(on) }
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const pond = createPond()
    let render, images, w, h, unit, frame = 0, last = 0, rest = 0, gone = false

    const draw = () => render?.(w, h, unit, pond.koi, pond.ripples)
    const size = () => {
      if (el.clientWidth === w && el.clientHeight === h) return
      w = el.clientWidth
      h = el.clientHeight
      if (!w || !h) return
      const px = Math.min(devicePixelRatio || 1, 3)
      canvas.width = Math.round(w * px)
      canvas.height = Math.round(h * px)
      const { offsetLeft, offsetTop, offsetWidth } = lotus.current // its middle is the middle of the pond
      unit = offsetWidth / 0.4444
      if (pond.koi) pond.resize(offsetLeft, offsetTop, unit)
      else pond.place(offsetLeft, offsetTop, unit)
      draw()
      // Hold still until the size settles
      cancelAnimationFrame(frame)
      clearTimeout(rest)
      if (!still && render) rest = setTimeout(swim, 200)
    }
    const swim = () => { last = performance.now(); frame = requestAnimationFrame(tick) }
    const tick = (now) => {
      pond.step(Math.min(0.05, (now - last) / 1000))
      last = now
      draw()
      frame = requestAnimationFrame(tick)
    }
    // The words and 24px around them stay calm
    const onWords = ({ clientX: x, clientY: y }) => [...el.parentElement.querySelectorAll('.hello > *')].some((p) => {
      const r = p.getBoundingClientRect()
      return x > r.left - 24 && x < r.right + 24 && y > r.top - 24 && y < r.bottom + 24
    })
    const touch = (e) => {
      if (still || !render || !e.isPrimary || e.button || e.target.closest('a') || onWords(e)) return
      const r = el.getBoundingClientRect()
      pond.touch(e.clientX - r.left, e.clientY - r.top)
    }
    // The browser can drop the WebGL context (GPU reset, sleep, too many tabs). Show the still
    // painting meanwhile, ask for the context back, and swim on once it returns.
    const lost = (e) => { e.preventDefault(); cancelAnimationFrame(frame); clearTimeout(rest); render = null; show(false) }
    const restored = () => {
      render = createRenderer(canvas, images)
      if (!render) return
      draw()
      show(true)
      if (!still) swim()
    }
    const watch = new ResizeObserver(size)

    Promise.all(['/media/koi-red.webp', '/media/koi-blue.webp', '/media/koi-gold.webp'].map(load)).then((loaded) => {
      if (gone) return
      images = loaded
      render = createRenderer(canvas, images)
      if (!render) return
      size()
      show(true)
      watch.observe(el)
    }, () => {}) // the still painting stays
    document.addEventListener('pointerdown', touch) // the whole page is water, except the words and links
    canvas.addEventListener('webglcontextlost', lost)
    canvas.addEventListener('webglcontextrestored', restored)
    return () => {
      gone = true
      cancelAnimationFrame(frame)
      clearTimeout(rest)
      watch.disconnect()
      document.removeEventListener('pointerdown', touch)
      canvas.removeEventListener('webglcontextlost', lost)
      canvas.removeEventListener('webglcontextrestored', restored)
      canvas.getContext('webgl')?.getExtension('WEBGL_lose_context')?.loseContext()
      canvas.remove()
    }
  }, [])

  return (
    <div ref={box} className="pond" aria-hidden="true">
      <img className="water" src="/media/water.webp" width="2000" height="2000" alt="" />
      {!live && <img className="still" src="/media/koi-still.webp" width="1800" height="1800" alt="" />}
      {/* the canvas goes here, made in the effect */}
      <img ref={lotus} className="lotus" src="/media/lotus.webp" width="1400" height="1260" alt="" />
    </div>
  )
}
