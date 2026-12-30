// Facts about the author for search engines, in schema.org terms. They must agree with Home and Work.
export const site = 'https://dawood95.github.io'

const id = `${site}/#sheik-dawood`

export const person = {
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  url: `${site}/`,
  mainEntity: {
    '@type': 'Person',
    '@id': id,
    name: 'Sheik Dawood',
    url: `${site}/`,
    jobTitle: 'Applied AI researcher',
    description: 'Applied AI researcher and generalist engineer. Previously a founding engineer at Vinci.',
    knowsAbout: ['Machine learning', 'Physics foundation models', 'Finite element solvers', 'Computational geometry', '3D computer vision', 'Deep learning accelerators'],
    alumniOf: [
      { '@type': 'CollegeOrUniversity', name: 'Purdue University' },
      ...['Vinci', 'Amazon Prime Video', 'CrowdStrike', 'Micron', 'FWDNXT', 'Perceive'].map((name) => ({ '@type': 'Organization', name })),
    ],
    sameAs: ['https://github.com/dawood95', 'https://linkedin.com/in/dawood95'],
  },
}

export const articles = (papers) => ({
  '@context': 'https://schema.org',
  '@graph': papers.map((p) => ({
    '@type': 'ScholarlyArticle',
    name: p.title,
    url: p.links[0][1],
    datePublished: p.venue.match(/\d{4}$/)[0],
    contributor: { '@type': 'Person', '@id': id, name: 'Sheik Dawood' },
  })),
})
