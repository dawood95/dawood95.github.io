// The figures for CoCoa. The curves are the original plots, cropped to the panel; the text around them is real,
// so it stays sharp. `from`, `x` and `y` are positions in the original picture, in pixels. The flat ends are cut off.
const PLOTS = [
  {
    file: 'logp', title: 'logP', from: 25, x: [[30, '−10'], [106, '−5'], [181, '0'], [257, '5']],
    y: [54.5, 240.5], rows: ['', '−4', '', '−2', '', '0', '', '2', '', '4', '', 'dataset'],
  },
  {
    file: 'tpsa', title: 'TPSA', from: 22, x: [[36, '0'], [109, '50'], [181, '100'], [254, '150']],
    y: [50, 240], rows: ['0', '', '20', '', '40', '', '60', '', '80', '', '100', '', '120', '', '', 'dataset'],
  },
  {
    file: 'sascore', title: 'SA score', from: 40, x: [[60, '0'], [121, '2'], [181, '4'], [242, '6'], [302, '8']],
    y: [55, 240.5], rows: ['0', '', '2', '', '4', '', '6', '', '8', '', 'dataset'],
  },
]

export function Properties({ children }) {
  const s = 160 / 285 // each panel shows 285 px of its picture, 160 wide
  return (
    <figure className="properties">
      <svg viewBox="0 0 674 183" role="img" aria-label="Three plots of stacked curves, one curve for each value the model was conditioned on, with the dataset at the bottom. As logP goes from minus 5 to 5, TPSA from 0 to 140 and SA score from 0 to 9, the curves of the generated compounds move to the right.">
        {PLOTS.map(({ file, title, from, x, y: [top, bottom], rows }, i) => (
          <g key={file} transform={`translate(${62 + i * 225} 17)`}>
            <text y="-6" className="title">{title}</text>
            <svg width="160" height={249 * s} viewBox={`${from} 0 285 249`}>
              {x.map(([at]) => <line key={at} x1={at} x2={at} y2="249" />)}
              <image href={`/media/cocoa-${file}.webp`} width="363" />
            </svg>
            {x.map(([at, text]) => <text key={at} x={(at - from) * s} y="152" textAnchor="middle">{text}</text>)}
            {rows.map((text, r) => text && <text key={r} x="-5" y={4 + (top + (r * (bottom - top)) / (rows.length - 1)) * s} textAnchor="end">{text}</text>)}
          </g>
        ))}
        <text transform="translate(11 92) rotate(-90)" textAnchor="middle">Conditioned on</text>
        <text x="367" y="181" textAnchor="middle">Generated</text>
      </svg>
      <figcaption>{children}</figcaption>
    </figure>
  )
}

const Arrow = () => <svg className="arrow" viewBox="0 0 22 10"><path d="M1 5h18M15 1.5 19.5 5 15 8.5" /></svg>
const Shape = () => <svg viewBox="0 0 34 76"><path className="coder" d="M1 1 33 19V57L1 75Z" /></svg>
const Flow = ({ back }) => (
  <svg viewBox="0 0 64 76">
    <rect x="1" y="1" width="62" height="43" />
    <text x="32" y="29.5" textAnchor="middle">CNF</text>
    <path d={back ? 'M17 59C31 59 32 70 46 70' : 'M17 70C31 70 32 59 46 59'} />
    <text x="8" y={back ? 65 : 75} textAnchor="middle">{back ? 't' : '0'}</text>
    <text x="56" y={back ? 75 : 65} textAnchor="middle">{back ? '0' : 't'}</text>
  </svg>
)
// eslint-disable-next-line @next/next/no-img-element
const Image = ({ name }) => <img src={`/media/cocoa-${name}.webp`} alt="" loading="lazy" />

const STEPS = [
  ['Initial compound', <Image key="" name="initial" />],
  ['Encoding', <Shape key="" />],
  ['Latent space', <Image key="" name="latent" />],
  ['Training', <Flow key="" />],
  ['Transformed latent space', <Image key="" name="transformed" />],
  ['Testing', <Flow key="" back />],
  ['Decoding', <Shape key="" />],
  ['Novel compound', <Image key="" name="novel" />],
]

// The overview picture from the slides, with real text. It goes right along the top row, down, then left.
export function Overview({ children }) {
  return (
    <figure>
      <div className="overview" role="img" aria-label="Diagram. An initial compound is encoded into a latent space. A continuous normalizing flow (CNF) turns that into a transformed latent space. The CNF runs in reverse, and the decoder turns the result into a novel compound.">
        {STEPS.map(([label, art], i) => (
          <div key={label} className="step" style={{ gridArea: i < 4 ? `1 / ${2 * i + 1}` : `3 / ${15 - 2 * i}` }}>{art}<span>{label}</span></div>
        ))}
        {[2, 4, 6].map((c) => <div key={c} className="next" style={{ gridArea: `1 / ${c}` }}><Arrow /></div>)}
        <div className="next down" style={{ gridArea: '2 / 7' }}><Arrow /></div>
        {[6, 4, 2].map((c) => <div key={c} className="next back" style={{ gridArea: `3 / ${c}` }}><Arrow /></div>)}
      </div>
      <figcaption>{children}</figcaption>
    </figure>
  )
}

const RESULTS = [
  ['None', '97.96', '100.00', '99.95'],
  ['logP', '94.29', '99.99', '99.99'],
  ['TPSA', '97.62', '99.99', '99.96'],
  ['SA score', '95.25', '97.70', '99.90'],
  ['logP, TPSA', '95.42', '99.99', '100.00'],
  ['logP, SA score', '93.85', '98.74', '99.95'],
  ['All three', '94.18', '98.17', '99.96'],
]

export function Results({ children }) {
  return (
    <table className="results">
      <caption>{children}</caption>
      <thead><tr>{['Conditioned on', 'Valid', 'Unique', 'New'].map((t) => <th key={t} scope="col">{t}</th>)}</tr></thead>
      <tbody>
        {RESULTS.map(([given, ...shares]) => (
          <tr key={given}><th scope="row">{given}</th>{shares.map((n, i) => <td key={i}>{n}%</td>)}</tr>
        ))}
      </tbody>
    </table>
  )
}
