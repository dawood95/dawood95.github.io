/* eslint-disable @next/next/no-img-element */
// A big koi that swims in from the right edge, beside the top of the page
const SIZE = { gold: [1064, 1152] }

export default function Koi({ color }) {
  const [width, height] = SIZE[color]
  return <img className={`koi ${color}`} src={`/media/title-${color}.webp`} width={width} height={height} alt="" />
}
