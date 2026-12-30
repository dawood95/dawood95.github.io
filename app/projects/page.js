import Loop from '../../components/Loop.js'
import Scene from '../../components/Scene.js'
import { getProjects } from '../../lib/projects.js'

export const metadata = {
  title: 'Projects',
  description: 'Sheik Dawood’s projects: stone carving toolpaths, a chip macro placer, an emergency ventilator, video compression, NNLab and lane prediction.',
}

function Project({ project: p }) {
  return (
    <div>
      <div className="frame">
        {p.clip
          ? <Loop name={p.clip} label={p.alt} />
          // eslint-disable-next-line @next/next/no-img-element
          : <img src={`/media/${p.image}.webp`} alt={p.alt} loading="lazy" />}
      </div>
      <h3>{p.title}</h3>
      <div dangerouslySetInnerHTML={{ __html: p.html }} />
      {p.links.length > 0 && <p className="links">{p.links.map(([label, href]) => <a key={href} href={href}>{label}</a>)}</p>}
    </div>
  )
}

export default function ProjectsPage() {
  const projects = getProjects(), years = [...new Set(projects.map((p) => p.year))]
  return (
    <main className="page">
      <Scene name="projects" />
      <div className="lead">
        <h1>Things I’m tinkering with</h1>
      </div>
      {years.map((year) => (
        <section className="made" key={year}>
          <h2>{year}</h2>
          <div className="gallery">
            {projects.filter((p) => p.year === year).map((p) => <Project key={p.name} project={p} />)}
          </div>
        </section>
      ))}
    </main>
  )
}
