import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { projects, projectsIntro } from '../data/projects'
import { thumbUrl } from '../lib/thumbs'
import ParallaxImage from './ParallaxImage'
import TypewriterLabel from './TypewriterLabel'
import { spotlightProps } from '../lib/spotlight'
import { topicForProject } from '../data/topics'
import Resources from './Resources'
import { useReducedMotion } from '../hooks/useReducedMotion'

const asset = (src) => import.meta.env.BASE_URL + src.replace(/^\//, '')

// Silent looping clip that downloads and plays only near the viewport (autoPlay
// would fetch it on page load) and pauses when scrolled away. If the browser
// refuses to play (e.g. iOS Low Power Mode), the poster stays.
// With reduced motion nothing plays by itself: the poster stays and the
// visitor gets the player's own controls.
function LazyVideo({ src, poster, className }) {
  const ref = useRef(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const video = ref.current
    if (!video) return
    if (reduced) {
      video.pause()
      return
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.muted = true
          video.play().catch(() => {})
        } else {
          video.pause()
        }
      },
      { rootMargin: '200px' },
    )
    observer.observe(video)
    return () => observer.disconnect()
  }, [reduced])

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      controls={reduced}
      preload="none"
      muted
      loop
      playsInline
      className={className}
    />
  )
}

function ResourcePill({ href, children }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-block font-mono text-[14px] tracking-[0.05em] px-3 py-1 rounded-full border border-border text-text/65 hover:text-navy hover:border-navy hover:bg-navy/5 transition-all"
    >
      {children} &rarr;
    </a>
  )
}

function ProjectCard({ project, index, className = '' }) {
  const [open, setOpen] = useState(false)
  // Some contributions have a page of their own (src/data/topics.js)
  const topic = topicForProject(project.id)

  const pubs = project.publications
    ? project.publications
    : project.publication
      ? [project.publication]
      : []

  // Collapsed view shows the first two sentences. The final chunk keeps its own
  // full stop, so normalise rather than always appending one.
  const sentences = project.description.split('. ')
  const hasMore = sentences.length > 2
  const preview = sentences.slice(0, 2).join('. ').replace(/\.$/, '') + '.'

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      {...spotlightProps}
      className={`spotlight bg-bg rounded-xl border border-border overflow-hidden ${className}`}
    >
      {/* Media */}
      {project.image && (
        <ParallaxImage className="relative">
          <img
            src={thumbUrl(project.image)}
            alt={project.title}
            loading="lazy"
            className="w-full rounded-t-xl"
          />
          {project.imageCredit && (
            <p className="absolute bottom-1 right-2 text-[11px] text-white/60 italic">
              Image credit: {project.imageCredit}
            </p>
          )}
        </ParallaxImage>
      )}
      {project.video && (
        <ParallaxImage>
          <LazyVideo
            src={asset(project.video)}
            poster={project.videoPoster ? asset(project.videoPoster) : undefined}
            className="w-full rounded-t-xl"
          />
        </ParallaxImage>
      )}

      {/* Content */}
      <div className="p-6">
        {project.status && (
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-sage/50 bg-sage/10 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.1em] text-navy/75">
            <span className="h-1.5 w-1.5 rounded-full bg-sage" aria-hidden="true" />
            {project.status}
          </p>
        )}
        <h3 className="font-display text-[26px] font-semibold text-navy leading-snug">
          {project.title}
        </h3>

        {/* Collapsed: first sentence. Expanded: full. */}
        <div className="mt-3">
          <AnimatePresence mode="wait">
            {open ? (
              <motion.p
                key="full"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="text-[17px] text-text/70 leading-relaxed"
              >
                {project.description}
              </motion.p>
            ) : (
              <motion.p
                key="short"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="text-[17px] text-text/70 leading-relaxed"
              >
                {preview}
                {hasMore && (
                  <button
                    type="button"
                    aria-expanded={false}
                    onClick={() => setOpen(true)}
                    className="ml-1 text-navy/50 hover:text-navy transition-colors"
                  >
                    ...more
                  </button>
                )}
              </motion.p>
            )}
          </AnimatePresence>
          {open && hasMore && (
            <button
              type="button"
              aria-expanded={true}
              onClick={() => setOpen(false)}
              className="mt-1 text-[14px] text-navy/40 hover:text-navy transition-colors"
            >
              Show less
            </button>
          )}
        </div>

        {/* Publications */}
        {pubs.length > 0 && (
          <div className="mt-4 space-y-1">
            {pubs.map((pub, i) => (
              <a
                key={i}
                href={pub.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group block text-[15px] text-text/65 hover:text-navy transition-colors"
              >
                {pub.text}
                {pub.label && (
                  <>
                    {' '}
                    <span className="ml-1 inline-block font-mono text-[11px] uppercase tracking-[0.08em] text-text/65 border border-border rounded px-1.5 py-px group-hover:text-navy/70 group-hover:border-navy/30 transition-colors">
                      {pub.label}
                    </span>
                  </>
                )}
              </a>
            ))}
          </div>
        )}

        {/* Resource pills */}
        {project.resources && project.resources.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {project.resources.map((r, i) => (
              <ResourcePill key={i} href={r.href}>
                {r.label}
              </ResourcePill>
            ))}
          </div>
        )}

        {topic && (
          <a
            href={topic.path}
            className="group/more mt-5 inline-flex items-center gap-1.5 font-mono text-[13px] uppercase tracking-[0.1em] text-navy underline underline-offset-4 hover:text-sage-ink transition-colors"
          >
            {topic.title}: papers, protocol and data in one page
            <span aria-hidden="true" className="inline-block transition-transform duration-300 group-hover/more:translate-x-1">&rarr;</span>
          </a>
        )}
      </div>
    </motion.div>
  )
}

export default function Projects() {
  // First paragraph is the display lead; any further paragraphs are body text.
  const [introLead, ...introBody] = projectsIntro
    .split('\n\n')
    .map((p) => p.trim())
    .filter(Boolean)

  // Two explicit columns instead of multi-column height balancing, so each card's
  // neighbours stay predictable: the first half of projects.js fills the left
  // column top-to-bottom, the rest fills the right. Reorder projects.js to change
  // the layout.
  const mid = Math.ceil(projects.length / 2)
  const columns = [projects.slice(0, mid), projects.slice(mid)]

  return (
    <section id="projects" className="py-24 bg-bg-soft px-6">
      <div className="max-w-5xl mx-auto">
        {/* Section label */}
        <TypewriterLabel text="Research contributions" className="mb-14" />

        {/* Intro — pull quote + body */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="max-w-[750px] mx-auto text-center py-8 mb-10"
        >
          <p className="font-display text-[1.3em] italic text-navy leading-relaxed mb-4">
            {introLead}
          </p>
          {introBody.map((para, i) => (
            <p key={i} className="text-[17px] text-text/70 leading-relaxed mt-4 first:mt-0">
              {para}
            </p>
          ))}
          <div className="mt-8 mx-auto w-16 h-px bg-border" />
        </motion.div>

        {/* Project cards — two explicit columns so neighbours stay predictable.
            Single-column: the wrappers go display:contents so every card becomes
            a direct grid item, letting ongoing work order last instead of
            surfacing mid-list at the foot of the left column. */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          {columns.map((column, c) => (
            <div key={c} className="contents md:flex md:flex-col md:gap-6">
              {column.map((project, i) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  index={i}
                  className={project.status ? 'order-last md:order-none' : ''}
                />
              ))}
            </div>
          ))}
        </div>

        {/* Every shared dataset, protocol and code repository in one list */}
        <Resources />
      </div>
    </section>
  )
}
