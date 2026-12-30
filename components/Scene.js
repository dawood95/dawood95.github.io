// A painting of water that runs off the edge of the page (art/stream.mjs).
// Phones get their own crop. Other screens choose between the full picture and a smaller copy.
const SCENES = {
  work: { size: [1600, 1800], small: 1120, phone: [1326, 816], sizes: 'clamp(33vw, 50vw - 10rem, 60rem)' },
  papers: { size: [3840, 1653], small: 2160, phone: [1326, 1020], sizes: '100vw' },
  projects: { size: [3840, 640], small: 2160, phone: [1326, 816], sizes: 'max(100vw, 72rem)' },
}

export default function Scene({ name }) {
  const { size: [width, height], small, phone, sizes } = SCENES[name], src = `/media/stream-${name}`
  return (
    <picture className={`scene ${name}`}>
      <source media="(max-width: 40rem)" srcSet={`${src}-s.webp`} width={phone[0]} height={phone[1]} />
      <img src={`${src}.webp`} srcSet={`${src}-m.webp ${small}w, ${src}.webp ${width}w`} sizes={sizes} width={width} height={height} alt="" loading={name === 'papers' ? 'lazy' : 'eager'} />
    </picture>
  )
}
