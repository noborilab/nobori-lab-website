// Builds Schema.org JSON-LD from the site's data files and returns a Vite
// plugin that injects it into index.html <head> at build/serve time.
// Sourcing from the data modules keeps the structured data from drifting.

import { org, pi, SITE_URL } from '../src/data/identity.js'
import { selected, originalArticles, reviews } from '../src/data/publications.js'

const ORG_ID = `${SITE_URL}/#lab`
const PI_ID = `${SITE_URL}/#pi`
export const SITE_ID = `${SITE_URL}/#website`

// Lets search engines show "Nobori Lab" as the site name.
function websiteNode() {
  return {
    '@type': 'WebSite',
    '@id': SITE_ID,
    name: org.name,
    url: SITE_URL,
    inLanguage: 'en-GB',
    publisher: { '@id': ORG_ID },
  }
}

function organizationNode() {
  return {
    '@type': ['Organization', 'ResearchOrganization'],
    '@id': ORG_ID,
    name: org.name,
    url: org.url,
    logo: org.logo,
    email: org.email,
    parentOrganization: { '@type': 'Organization', name: org.parent.name, url: org.parent.url },
    address: {
      '@type': 'PostalAddress',
      streetAddress: org.address.street,
      addressLocality: org.address.locality,
      postalCode: org.address.postalCode,
      addressCountry: org.address.country,
    },
    founder: { '@id': PI_ID },
    member: { '@id': PI_ID },
  }
}

function personNode() {
  return {
    '@type': 'Person',
    '@id': PI_ID,
    name: pi.name,
    jobTitle: pi.jobTitle,
    image: pi.image,
    url: `${SITE_URL}/#cv`,
    affiliation: { '@id': ORG_ID },
    worksFor: { '@id': ORG_ID },
    knowsAbout: pi.knowsAbout,
    sameAs: pi.sameAs,
  }
}

// Every paper once (the same paper can sit in more than one list). The author
// strings in publications.js are abbreviated ("...", "et al."), so only the PI,
// who is an author of each, is named; the journal, not the lab, is the publisher.
function publicationNodes() {
  const seen = new Set()
  return [...selected, ...originalArticles, ...reviews]
    .filter((p) => p.link && !seen.has(p.title) && seen.add(p.title))
    .map((p) => {
      const doi = p.link.match(/doi\.org\/(10\..+)$/)?.[1]
      return {
        '@type': 'ScholarlyArticle',
        name: p.title,
        headline: p.title,
        datePublished: String(p.year),
        url: p.link,
        ...(doi && { identifier: { '@type': 'PropertyValue', propertyID: 'DOI', value: doi } }),
        isPartOf: { '@type': 'Periodical', name: p.journal },
        author: { '@id': PI_ID },
      }
    })
}

// Topic pages (/phytomap/, /primer-cells/): what the page is, where it sits in
// the site and, when the topic has an FAQ, its questions and answers.
export function topicPageData({ name, description, url, faq = [] }) {
  const graph = [
    {
      '@type': 'WebPage',
      '@id': `${url}#page`,
      url,
      name,
      description,
      inLanguage: 'en-GB',
      isPartOf: { '@id': SITE_ID },
      about: { '@id': ORG_ID },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: org.name, item: SITE_URL },
        { '@type': 'ListItem', position: 2, name, item: url },
      ],
    },
  ]
  if (faq.length) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: faq.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    })
  }
  return { '@context': 'https://schema.org', '@graph': graph }
}

export function buildStructuredData() {
  const graph = [websiteNode(), organizationNode(), personNode(), ...publicationNodes()]
  return { '@context': 'https://schema.org', '@graph': graph }
}

// Escape the two characters that can break out of a <script> context or an
// HTML attribute; JSON.stringify handles the rest.
export function safeJson(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c').replace(/&/g, '\\u0026')
}

export function structuredDataPlugin() {
  return {
    name: 'nobori-structured-data',
    transformIndexHtml(html) {
      const tag = `<script type="application/ld+json">${safeJson(buildStructuredData())}</script>`
      return html.replace('</head>', `    ${tag}\n  </head>`)
    },
  }
}
