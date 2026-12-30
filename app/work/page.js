import Facts from '../../components/Facts.js'
import Loop from '../../components/Loop.js'
import { Overview, Properties, Results } from '../../components/Cocoa.js'
import Scene from '../../components/Scene.js'
import { papers, patents } from '../../content/papers.js'
import { articles } from '../../content/person.js'

export const metadata = {
  title: 'Work',
  description: 'Sheik Dawood’s work in physics simulation, VFX, cybersecurity, deep learning accelerators, drug discovery and physical retail, with papers and patents.',
}

function Entry({ id, title, place, years, children }) {
  return (
    <section className="entry" id={id}>
      <h2>{title}</h2>
      <p className="when">{place}, {years}</p>
      {children}
    </section>
  )
}

function Picture({ name, alt, plot, children }) {
  return (
    <figure>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <div className={`frame ${plot ? 'plot' : name}`}><img src={`/media/${name}.webp`} alt={alt} loading="lazy" /></div>
      <figcaption>{children}</figcaption>
    </figure>
  )
}

// The pictures of one job, in a row that scrolls sideways when they do not fit
function Strip({ mixed, children }) {
  return <div className={mixed ? 'strip mixed' : 'strip'} role="group" aria-label="Pictures" tabIndex={0}>{children}</div>
}

export default function Work() {
  return (
    <main className="page work">
      <Facts data={articles(papers)} />
      <Scene name="work" />
      <div className="lead">
        <h1>
          I’ve built things for <a href="#physics">physics simulation</a>, <a href="#vfx">VFX</a>,{' '}
          <a href="#cybersecurity">cybersecurity</a>,{' '}
          <a href="#deep-learning-accelerators">deep learning accelerators</a>, <a href="#drug-discovery">drug discovery</a>{' '}
          and <a href="#physical-retail">physical retail</a>.
        </h1>
        <p>
          Along the way, I’ve co‑authored <a href="#papers">six papers</a> and <a href="#patents">four patents</a>.
        </p>
      </div>
      <Entry id="physics" title="Physics and geometry" place="Vinci" years="2024 to 2026">
        <p>
          I was a founding engineer at Vinci, where we built foundation models for engineering simulations. I designed,
          trained and shipped physics foundation models and geometry representation models. I also built a multi-GPU
          finite element solver framework with multi-resolution meshing, which helped us
          scale past 12 billion degrees of freedom on eight H200s. Vinci has since
          published <a href="https://www.getvinci.ai/blog/fifteen-trillion-degrees-of-freedom-what-vincis-benchmarks-on-amd-instinct-mi350x-change-about-hardware-design/">benchmarks on AMD GPUs</a>.
        </p>
        <p>
          Beyond ML and computational physics, I worked on a number of computational geometry problems, like building a fast and
          robust GPU-based signed distance function (SDF) calculator.
        </p>
        <Strip>
          <Picture name="vinci-viewer" alt="Vinci’s app. A circuit board, colored by temperature, is pulled apart into its layers. Each layer is blue, with one hot spot that shades from green to red.">
            The app: heat in a circuit board (Vinci)
          </Picture>
          <Picture name="vinci-nm" alt="A close-up of heat in a simulated chip, in shades of red and white. Its many fine lines stand out from the areas around them.">
            Heat at nm-level resolution (Vinci)
          </Picture>
        </Strip>
      </Entry>
      <Entry id="vfx" title="VFX" place="Amazon Prime Video" years="2022 to 2024">
        <p>
          At Prime Video, I was an applied scientist working on virtual product placement, where we built an
          automated VFX pipeline to insert product placements into catalog titles in post-production. I worked on
          automating the matchmoving process by designing and training deep keypoint detectors and trackers to
          improve an off-the-shelf SfM pipeline, reducing artist intervention by 65%.
        </p>
        <p>
          I also built a real-time inference engine that ran multiple computer vision models and compositing at 60 FPS,
          6× faster than before, to enable the same on live Twitch streams.
        </p>
        <Strip>
          <figure>
            <div className="frame stack">
              {/* eslint-disable @next/next/no-img-element */}
              <img src="/media/placement-before.webp" alt="A man in a suit crosses a street, twice. In the upper picture the wall behind him is bare. In the lower one it has a blue TurboTax sign." loading="lazy" />
              <img src="/media/placement-after.webp" alt="" loading="lazy" />
              {/* eslint-enable @next/next/no-img-element */}
            </div>
            <figcaption>Reacher, before and after (Prime Video)</figcaption>
          </figure>
          <Picture name="placement-twitch" alt="A streamer talks into a microphone. An Audible poster hangs on the wall behind them.">
            Audible poster added to a Twitch stream
          </Picture>
        </Strip>
      </Entry>
      <Entry id="cybersecurity" title="Cybersecurity" place="CrowdStrike" years="2021 to 2022">
        <p>
          At CrowdStrike, I worked on the OverWatch R&amp;D team, researching methods to detect malicious activity from command
          line data. I built the data pipeline for a 7 TB corpus and trained a BERT-style language model on it. We then used
          the encoder’s embeddings to train a classifier, which raised 20% fewer false alarms than keyword filters.
        </p>
      </Entry>
      <Entry id="deep-learning-accelerators" title="Deep learning accelerators" place="FWDNXT and Micron" years="2018 to 2021">
        <p>
          I was a founding engineer at FWDNXT, where we built a custom, power-efficient deep learning inference accelerator. I designed,
          trained and optimized compute-efficient neural networks for computer vision, audio processing, NLP and robotics.
          Outside of the models, I also helped with FPGA bring-up and compiler optimizations. Below are
          some demos running on the accelerator.
        </p>
        <p>
          FWDNXT was acquired by Micron in 2019. There, besides building models for the accelerator, I built models that
          detect process faults early in Micron’s fabs, reducing downtime and saving an estimated
          $40M a year. I also worked on <a href="https://arxiv.org/abs/2205.13675">using RL as an optimizer</a> to map compute workloads onto a custom
          in-house systolic architecture.
        </p>
        <Strip>
          <figure className="frame"><Loop name="frankfurt" label="A person at a desk with detected pose and face drawn over the video" /></figure>
          <figure className="frame"><Loop name="driving" label="A drive through a city. Roads, cars, trees and sidewalks are each tinted in their own color." /></figure>
          <figure className="frame"><Loop name="satellite" label="A satellite picture that fills in, tile by tile, with colors for roads, buildings, trees and ponds" /></figure>
          <figure className="frame"><Loop name="pose" label="A person in an office with their detected body pose drawn over the video" /></figure>
          <figure className="frame"><Loop name="infrared" label="A night street in color on the left and in infrared on the right, with boxes around detected objects" /></figure>
        </Strip>
      </Entry>
      <Entry id="drug-discovery" title="Drug discovery" place="Purdue" years="2017 to 2020">
        <p>
          As part of my PhD research at Purdue, I worked on methods to optimize the drug discovery process. I built a
          generative model that designs chemical compounds conditioned on physical properties, with the idea that it could
          extend to protein-drug binding as well. The model uses a variational autoencoder (VAE) to encode compounds, and a
          continuous normalizing flow (CNF) to map Gaussian noise to the VAE’s latent space. You can
          find <a href="/media/cocoa-slides.pdf">slides from a talk</a> about this work
          and <a href="https://github.com/dawood95/compoundGAN">the code</a> online.
        </p>
        <Strip mixed>
          <Overview>Model architecture</Overview>
          <Properties>Properties of the generated compounds</Properties>
          <Results>10,000 generated compounds for each row</Results>
        </Strip>
      </Entry>
      <Entry id="physical-retail" title="Physical retail" place="Perceive" years="2016 to 2017">
        <p>
          I was a founding engineer (and first hire) at Perceive, where we built spatial analytics for brick-and-mortar
          stores. I trained computer vision models and built multi-camera detection, tracking and triangulation pipelines.
          Perceive’s code is now <a href="https://prcvlabs.org">open source</a>.
        </p>
        <Strip>
          <Picture name="retail-cube" alt="A cluttered workshop with a cube on the floor, covered in black and white square markers. Small colored axes are drawn on each marker.">
            Custom calibration rig
          </Picture>
          <Picture name="retail-match" alt="Two views of the same store, side by side, with thin colored lines between matching points">
            Keypoint matching for triangulation
          </Picture>
        </Strip>
      </Entry>

      <Scene name="papers" />

      <section id="papers">
        <h2>Papers</h2>
        <ul className="papers">
          {papers.map((p) => (
            <li key={p.title}>
              <h3><a href={p.links[0][1]}>{p.title}</a></h3>
              <p>{p.venue}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="patents">
        <h2>Patents</h2>
        <ul className="points">
          {patents.map(([title, number, href]) => (
            <li key={title}>{title} ({href ? <a href={href}>{number}</a> : number})</li>
          ))}
        </ul>
      </section>
    </main>
  )
}
