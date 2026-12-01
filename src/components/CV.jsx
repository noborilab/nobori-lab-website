import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import TypewriterLabel from './TypewriterLabel'
import {
  experience,
  editorial,
  awards,
  invitedTalksByYear,
  reviewerGrants,
  reviewerJournals,
} from '../data/cv'
import { cvPdfPath } from '../data/identity'
import { thumbUrl } from '../lib/thumbs'

const headshotUrl = thumbUrl('/images/team/tatsuya-nobori.jpg')

function CollapsibleSection({ title, defaultOpen = true, children }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border-t border-border pt-6">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="w-full flex items-center justify-between group"
      >
        <h3 className="font-display text-2xl font-semibold text-navy">
          {title}
        </h3>
        <span className="text-text/65 group-hover:text-navy transition-colors text-xl">
          {open ? '\u2212' : '+'}
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="pt-4">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function YearToggle({ year, talks, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex items-center gap-2 group"
      >
        <span className="font-display text-[19px] italic text-sage-ink">
          {year}
        </span>
        <span className="text-text/65 group-hover:text-navy transition-colors text-base">
          {open ? '\u2212' : '+'}
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <ul className="pt-2 pb-1 pl-4 space-y-1.5">
              {talks.map((talk, i) => (
                <li key={i} className="text-[17px] text-text/70 flex gap-2">
                  <span className="text-navy/40 mt-0.5 shrink-0">&#9656;</span>
                  {talk}
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function CV() {
  const talkYears = Object.keys(invitedTalksByYear).sort((a, b) =>
    String(b).localeCompare(String(a)),
  )
  const recentTalkYears = new Set(talkYears.slice(0, 3))

  return (
    <section id="cv" className="py-24 bg-bg px-6">
      <div className="max-w-5xl mx-auto">
        {/* Section label */}
        {/* The name is the h2 just below, so this label stays a plain paragraph */}
        <TypewriterLabel text="Tatsuya Nobori" as="p" className="mb-14" />

        <div className="flex flex-col md:flex-row gap-12 md:gap-16">
          {/* Left — photo + identity */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="shrink-0 md:w-[200px]"
          >
            <img
              src={headshotUrl}
              alt="Tatsuya Nobori"
              loading="lazy"
              className="w-40 h-40 rounded-full mx-auto md:mx-0 object-cover"
            />
            <div className="mt-5 text-center md:text-left">
              <h2 className="font-display text-3xl font-semibold text-navy">
                Tatsuya Nobori
              </h2>
              <p className="mt-1 text-[18px] text-text/65 leading-snug">
                Group Leader,
                <br />
                The Sainsbury Laboratory
              </p>
              <div className="mt-4 space-y-1.5">
                <a
                  href="mailto:Tatsuya.Nobori@tsl.ac.uk"
                  className="block font-mono text-[14px] text-text/65 hover:text-navy transition-colors"
                >
                  Tatsuya.Nobori@tsl.ac.uk
                </a>
                <a
                  href="https://twitter.com/nobolly"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block font-mono text-[14px] text-text/65 hover:text-navy transition-colors"
                >
                  Twitter @nobolly
                </a>
                <a
                  href="https://bsky.app/profile/tatsuyanobori.bsky.social"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block font-mono text-[14px] text-text/65 hover:text-navy transition-colors"
                >
                  Bluesky @tatsuyanobori
                </a>
              </div>
              {/* Press feature — set apart from the contact handles */}
              <a
                href="https://www.the-scientist.com/living-maps-uncovering-the-spatial-biology-of-plants-73690"
                target="_blank"
                rel="noopener noreferrer"
                className="group mt-4 inline-flex items-center gap-1.5 font-mono text-[13px] uppercase tracking-[0.12em] text-sage-ink hover:text-navy transition-colors"
              >
                Featured in The Scientist
                <span className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true">&rarr;</span>
              </a>
              {/* PDF CV, generated from src/data/ at build time (scripts/cv-pdf.js) */}
              <div className="mt-5">
                <a
                  href={cvPdfPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  type="application/pdf"
                  aria-label="Download CV (PDF)"
                  className="group inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border text-navy font-mono text-[13px] uppercase tracking-[0.1em] hover:bg-navy/5 hover:border-navy/30 transition-all"
                >
                  <svg className="w-4 h-4 text-navy/60 group-hover:text-navy transition-colors" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
                  </svg>
                  Download CV
                  <span className="text-[11px] text-text/65">PDF</span>
                </a>
              </div>
            </div>
          </motion.div>

          {/* Right — CV content */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex-1 space-y-8"
          >
            {/* Education & Research Experience */}
            <CollapsibleSection title="Education & Research Experience">
              <div className="space-y-4">
                {experience.map((item, i) => (
                  <div key={i} className="flex gap-4">
                    <span className="font-display text-[18px] italic text-sage-ink shrink-0 w-[135px]">
                      {item.period}
                    </span>
                    <div>
                      <p className="text-[18px] text-text/70">
                        <span className="font-medium text-navy">
                          {item.institution}
                        </span>
                        {' \u2014 '}
                        {item.role}
                      </p>
                      {(item.location || item.detail) && (
                        <p className="text-[15px] text-text/65 mt-0.5">
                          {item.location}
                          {item.location && item.detail && (
                            <span className="mx-1.5 text-text/65">&middot;</span>
                          )}
                          {item.detail}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CollapsibleSection>

            {/* Awards & Honors */}
            <CollapsibleSection title="Awards & Honors">
              <ul className="space-y-2">
                {awards.map((item, i) => (
                  <li key={i} className="text-[18px] text-text/70 flex gap-2">
                    <span className="text-coral-ink mt-0.5 shrink-0">&#9656;</span>
                    {item.href ? (
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline decoration-sage/30 underline-offset-2 md:no-underline md:inline-flex md:items-center md:gap-1 hover:text-navy hover:translate-x-[3px] transition-all duration-200"
                      >
                        {item.text}
                        <svg className="hidden md:inline w-3.5 h-3.5 text-sage-ink/50 group-hover:text-sage-ink shrink-0" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3.5 8.5L8.5 3.5M8.5 3.5H4.5M8.5 3.5V7.5"/></svg>
                      </a>
                    ) : (
                      item.text
                    )}
                  </li>
                ))}
              </ul>
            </CollapsibleSection>

            {/* Editorial Activities */}
            <CollapsibleSection title="Editorial Activities">
              <ul className="space-y-2">
                {editorial.map((item, i) => (
                  <li key={i} className="text-[18px] text-text/70 flex gap-2">
                    <span className="text-sage-ink mt-0.5 shrink-0">&#9656;</span>
                    {item}
                  </li>
                ))}
              </ul>
            </CollapsibleSection>

            {/* Selected Invited Talks — recent 2 years open by default */}
            <CollapsibleSection
              title="Selected Invited Talks"
              defaultOpen={true}
            >
              <div className="space-y-3">
                {talkYears.map((year) => (
                  <YearToggle
                    key={year}
                    year={year}
                    talks={invitedTalksByYear[year]}
                    defaultOpen={recentTalkYears.has(year)}
                  />
                ))}
              </div>
            </CollapsibleSection>

            {/* Ad Hoc Reviewer — compact inline */}
            <CollapsibleSection title="Ad Hoc Reviewer">
              <div className="space-y-3">
                <div>
                  <span className="font-mono text-[13px] uppercase tracking-[0.15em] text-text/65">
                    Grants
                  </span>
                  <p className="mt-1 text-[17px] text-text/70 leading-relaxed">
                    {reviewerGrants.join(', ')}
                  </p>
                </div>
                <div>
                  <span className="font-mono text-[13px] uppercase tracking-[0.15em] text-text/65">
                    Journals
                  </span>
                  <p className="mt-1 text-[17px] text-text/70 leading-relaxed">
                    {reviewerJournals.join(', ')}
                  </p>
                </div>
              </div>
            </CollapsibleSection>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
