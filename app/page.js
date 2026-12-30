import Link from 'next/link'
import Facts from '../components/Facts.js'
import Pond from '../components/Pond.js'
import { person } from '../content/person.js'

export default function Home() {
  return (
    <main className="home">
      <Facts data={person} />
      <Pond />
      <div className="hello">
        <h1>Hi, I’m Dawood</h1>
        <p>
          I’m an applied AI researcher and generalist engineer. I love taking challenging, research-heavy problems
          from hypothesis all the way to product. Jack of all trades, master of some.
        </p>
        <p>
          Most recently, I was a founding engineer at <Link href="/work/#physics">Vinci</Link>, building physics
          foundation models and high-performance PDE solvers. Before that, I worked
          across <Link href="/work/#vfx">VFX</Link>, <Link href="/work/#cybersecurity">cybersecurity</Link>, <Link href="/work/#deep-learning-accelerators">deep learning
          accelerators</Link> and <Link href="/work/#drug-discovery">drug discovery</Link>.
        </p>
        <p>
          Currently, I’m exploring how best to spend the next chapter of my career. If you’re working on something
          interesting and hard, I’d love to chat or grab coffee!
        </p>
        <p className="links">
          <a href="mailto:dawood95@gmail.com">Email</a>
          <a href="/sheik-dawood-resume.pdf">Resume</a>
          <a href="https://github.com/dawood95">GitHub</a>
          <a href="https://linkedin.com/in/dawood95">LinkedIn</a>
        </p>
      </div>
    </main>
  )
}
