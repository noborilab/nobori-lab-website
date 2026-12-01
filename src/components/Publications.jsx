import { useState, useRef, useEffect, lazy, Suspense } from 'react'
import { flushSync } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  selected,
  originalArticles,
  reviews,
  journalColors,
} from '../data/publications'
import TypewriterLabel from './TypewriterLabel'
import { thumbUrl } from '../lib/thumbs'
import ProgressivePhoto from './ProgressivePhoto'
import { MORPH_NAME, supportsMorph, morph, ratioOf } from '../lib/viewTransition'

// Only fetched when a visitor opens the flipbook.
const PublicationFlipbook = lazy(() => import('./PublicationFlipbook'))

let twitterLoaded = false
function loadTwitterWidgets() {
  if (twitterLoaded) return Promise.resolve()
  return new Promise((resolve) => {
    const script = document.createElement('script')
    script.src = 'https://platform.twitter.com/widgets.js'
    script.async = true
    script.onload = () => {
      twitterLoaded = true
      resolve()
    }
    document.head.appendChild(script)
  })
}

const tabs = [
  { key: 'selected', label: 'Selected' },
  { key: 'original', label: 'Original Articles' },
  { key: 'reviews', label: 'Reviews & Commentaries' },
  { key: 'browse', label: 'Browse' },
]

function LinkChip({ href, children }) {
  if (!href) {
    return (
      <span className="font-mono text-[13px] uppercase tracking-[0.1em] px-3 py-1 rounded-full border border-border text-text/40">
        {children}
      </span>
    )
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="font-mono text-[13px] uppercase tracking-[0.1em] px-3 py-1 rounded-full border border-border text-text/65 hover:text-navy hover:border-navy transition-colors"
    >
      {children}
    </a>
  )
}

function JournalName({ journal, journalNote }) {
  return (
    <span>
      <span
        className="font-display text-[18px] italic"
        style={{ color: journalColors[journal] || '#666' }}
      >
        {journal}
      </span>
      {journalNote && (
        <span className="text-[15px] text-text/65 ml-1">{journalNote}</span>
      )}
    </span>
  )
}

function TweetEmbed({ url }) {
  const containerRef = useRef(null)
  const [status, setStatus] = useState('loading') // loading | loaded | failed

  useEffect(() => {
    let cancelled = false
    const el = containerRef.current
    if (!el) return

    const timeout = setTimeout(() => {
      if (!cancelled) setStatus('failed')
    }, 8000)

    loadTwitterWidgets()
      .then(() => {
        if (cancelled || !window.twttr || !containerRef.current) return
        const tweetId = url.split('/').pop().split('?')[0]
        return window.twttr.widgets.createTweet(tweetId, containerRef.current, {
          conversation: 'none',
          width: 550,
        })
      })
      .then((embedEl) => {
        if (cancelled) return
        clearTimeout(timeout)
        setStatus(embedEl ? 'loaded' : 'failed')
      })
      .catch(() => {
        if (!cancelled) {
          clearTimeout(timeout)
          setStatus('failed')
        }
      })

    return () => {
      cancelled = true
      clearTimeout(timeout)
    }
  }, [url])

  return (
    <div className="max-w-[550px]">
      {status === 'loading' && (
        <div className="flex items-center gap-3 py-6">
          <div
            className="w-5 h-5 border-2 border-text/15 border-t-navy/50 rounded-full"
            style={{ animation: 'spin 0.8s linear infinite' }}
          />
          <span className="text-[14px] text-text/65">Loading tweet...</span>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      )}
      <div ref={containerRef} style={{ display: status === 'loaded' ? 'block' : 'none' }} />
      {status === 'failed' && (
        <div className="py-4">
          <p className="text-[14px] text-text/65">
            Could not load tweet.{' '}
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-navy hover:underline"
            >
              View on X &rarr;
            </a>
          </p>
        </div>
      )}
    </div>
  )
}

function ExpandIcon() {
  return (
    <span
      className="hidden md:flex opacity-0 group-hover:opacity-100"
      style={{
        position: 'absolute', bottom: 6, right: 6,
        width: 20, height: 20, borderRadius: '50%',
        backgroundColor: 'rgba(0,0,0,0.4)',
        alignItems: 'center', justifyContent: 'center',
        transition: 'opacity 0.2s ease',
      }}
    >
      <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 2h4v4M6 14H2v-4M14 2L9.5 6.5M2 14l4.5-4.5" />
      </svg>
    </span>
  )
}

// `morphing`: opened through a view transition (the thumbnail grows into the
// figure), so the framer fade is skipped.
function FigureLightbox({ imgSrc, thumbSrc, ratio, alt, onClose, morphing }) {
  const closeRef = useRef(null)

  // Focus moves into the dialog and returns to the thumbnail on close
  useEffect(() => {
    const opener = document.activeElement
    closeRef.current?.focus({ preventScroll: true })
    return () => opener?.focus?.({ preventScroll: true })
  }, [])

  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  return (
    <motion.div
      initial={morphing ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={morphing ? undefined : { opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Figure: ${alt}`}
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/70" />
      <button
        ref={closeRef}
        type="button"
        onClick={(e) => { e.stopPropagation(); onClose() }}
        className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-white/15 flex items-center justify-center text-white/80 hover:bg-white/25 transition-colors"
        aria-label="Close"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" d="M18 6L6 18M6 6l12 12" /></svg>
      </button>
      <ProgressivePhoto
        src={imgSrc}
        thumb={thumbSrc}
        ratio={ratio}
        alt={alt}
        radius={8}
        style={{ position: 'relative', zIndex: 10, viewTransitionName: morphing ? MORPH_NAME : undefined }}
        onClick={(e) => e.stopPropagation()}
      />
    </motion.div>
  )
}

function SelectedCard({ pub }) {
  const [showThread, setShowThread] = useState(false)
  const [lightbox, setLightbox] = useState(false)
  // Where view transitions are available the thumbnail grows into the figure
  // and shrinks back on close; elsewhere the lightbox fades as before.
  const [morphing] = useState(supportsMorph)
  const [named, setNamed] = useState(false)
  const [ratio, setRatio] = useState(null)

  const openFigure = (e) => {
    const r = ratioOf(e.currentTarget)
    if (!morphing) {
      setRatio(r)
      setLightbox(true)
      return
    }
    // Name the thumbnail first so it is in the "before" snapshot.
    flushSync(() => { setRatio(r); setNamed(true) })
    morph(() => setLightbox(true))
  }
  const onFigureKey = (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return
    e.preventDefault()
    openFigure(e)
  }
  const closeFigure = () => {
    if (!morphing) {
      setLightbox(false)
      return
    }
    morph(() => setLightbox(false)).finished.finally(() => setNamed(false))
  }
  const thumbMorph = named && !lightbox ? MORPH_NAME : undefined

  // Small copy for the card; the full-size original opens in the lightbox.
  const imgSrc = pub.figure
    ? import.meta.env.BASE_URL + pub.figure.replace(/^\//, '')
    : null
  const thumbSrc = pub.figure ? thumbUrl(pub.figure) : null

  return (
    <div className="bg-bg rounded-xl border border-border overflow-hidden">
      {/* Top row: image + info side by side */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'flex-start',
        }}
      >
        {imgSrc ? (
          <>
            {/* Desktop — 140px wide, stretches to match text height, clickable lightbox */}
            <div
              onClick={openFigure}
              role="button"
              tabIndex={0}
              onKeyDown={onFigureKey}
              aria-label={`View ${pub.title} figure`}
              className="group hidden md:block"
              style={{
                width: 140, minWidth: 140, minHeight: 140,
                borderRadius: 8, overflow: 'hidden', flexShrink: 0,
                position: 'relative', margin: 16, alignSelf: 'stretch',
                cursor: 'pointer', transition: 'transform 0.2s ease',
                viewTransitionName: thumbMorph,
              }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.03)' }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)' }}
            >
              <img
                src={thumbSrc}
                alt={`Figure from: ${pub.title}`}
                loading="lazy"
                style={{
                  position: 'absolute', top: 0, left: 0,
                  width: '140px', height: '100%',
                  objectFit: 'cover', maxWidth: 'none', maxHeight: 'none',
                  display: 'block',
                }}
              />
              <ExpandIcon />
              {pub.figureCredit && (
                <p style={{ position: 'absolute', bottom: '28px', right: '8px', fontSize: '11px', color: 'rgba(255,255,255,0.6)', fontStyle: 'italic', margin: 0 }}>
                  {pub.figureCredit}
                </p>
              )}
            </div>
          </>
        ) : (
          <div
            className="hidden md:flex"
            style={{
              width: 140, minWidth: 140, minHeight: 140,
              borderRadius: 8, overflow: 'hidden', flexShrink: 0,
              margin: 16, alignSelf: 'stretch',
              background: `${journalColors[pub.journal] || '#666'}12`,
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0 16px',
            }}
          >
            <span
              className="font-display"
              style={{ fontSize: '16px', fontStyle: 'italic', textAlign: 'center', lineHeight: 1.4, color: journalColors[pub.journal] || '#666' }}
            >
              {pub.journal}
            </span>
          </div>
        )}

        <div className="p-5 flex-1" style={{ minWidth: 0 }}>
          <div className="flex items-center gap-2 mb-2">
            <JournalName journal={pub.journal} journalNote={pub.journalNote} />
            <span className="font-mono text-[14px] text-text/65">{pub.year}</span>
          </div>

          <h3 className="font-display text-[24px] font-semibold text-navy leading-snug">
            {pub.title}
          </h3>

          <p className="mt-1.5 text-[16px] text-text/65">{pub.authors}</p>

          {/* Link chips */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <LinkChip href={pub.link}>Link</LinkChip>
            <LinkChip href={pub.pdf}>PDF</LinkChip>
            {pub.biorxiv && <LinkChip href={pub.biorxiv}>bioRxiv</LinkChip>}
            {/* Desktop only: Thread pill link */}
            {pub.threadUrl && (
              <span className="hidden md:inline">
                <LinkChip href={pub.threadUrl}>Thread</LinkChip>
              </span>
            )}
            {/* Mobile only: 40x40 figure thumbnail inline with pills */}
            {imgSrc && (
              <div
                onClick={openFigure}
                role="button"
                tabIndex={0}
                onKeyDown={onFigureKey}
                aria-label={`View ${pub.title} figure`}
                className="md:hidden"
                style={{
                  width: 40, height: 40, minWidth: 40, minHeight: 40,
                  borderRadius: 6, overflow: 'hidden', flexShrink: 0,
                  position: 'relative', cursor: 'pointer',
                  border: '1px solid #E4E2DC',
                  viewTransitionName: thumbMorph,
                }}
              >
                <img
                  src={thumbSrc}
                  alt={`Figure from: ${pub.title}`}
                  loading="lazy"
                  style={{
                    position: 'absolute', top: 0, left: 0,
                    width: '40px', height: '40px',
                    objectFit: 'cover', maxWidth: 'none', maxHeight: 'none',
                    display: 'block',
                  }}
                />
              </div>
            )}
          </div>

          {/* Mobile: Tweet thread toggle button */}
          {pub.threadUrl && (
            <div className="mt-4 md:hidden">
              <button
                type="button"
                aria-expanded={showThread}
                onClick={() => setShowThread(!showThread)}
                className={`font-mono uppercase tracking-[0.1em] hover:text-navy transition-colors text-[13px] text-text/65`}
              >
                {showThread ? 'Hide thread \u25B4' : 'View thread \u25BE'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Highlights / media — full width below image+info row */}
      {pub.highlights && pub.highlights.length > 0 && (
        <div className="border-t border-border mx-5 mb-4 pt-3 pl-3 border-l-2 border-l-border space-y-1">
          <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-text/65">Highlighted in</span>
          {pub.highlights.map((h, i) =>
            h.href ? (
              <a
                key={i}
                href={h.href}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-[15px] text-text/65 hover:text-navy transition-colors"
              >
                {h.text}
              </a>
            ) : (
              <p key={i} className="text-[15px] text-text/65">
                {h.text}
              </p>
            ),
          )}
        </div>
      )}

      {/* Mobile: Tweet embed — full width below both image and info */}
      {pub.threadUrl && (
        <AnimatePresence>
          {showThread && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.35, ease: 'easeInOut' }}
              className="overflow-hidden md:hidden"
            >
              <div className="border-t border-border px-5 pt-4 pb-5 flex justify-center">
                <div className="max-w-[550px] w-full rounded-xl p-6" style={{ backgroundColor: '#F8F8F4' }}>
                  <TweetEmbed url={pub.threadUrl} />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}

      {/* Figure lightbox (mobile + desktop) */}
      {morphing ? (
        lightbox && imgSrc && (
          <FigureLightbox imgSrc={imgSrc} thumbSrc={thumbSrc} ratio={ratio} alt={pub.title} onClose={closeFigure} morphing />
        )
      ) : (
        <AnimatePresence>
          {lightbox && imgSrc && (
            <FigureLightbox imgSrc={imgSrc} thumbSrc={thumbSrc} ratio={ratio} alt={pub.title} onClose={closeFigure} />
          )}
        </AnimatePresence>
      )}
    </div>
  )
}

function CompactRow({ pub }) {
  return (
    <div
      className="py-3.5 border-t border-border first:border-t-0"
    >
      <div className="flex flex-col md:flex-row md:items-baseline gap-1 md:gap-4">
        <span className="font-mono text-[15px] text-text/65 shrink-0 w-9">
          {pub.year}
        </span>
        <div className="flex-1 min-w-0">
          <span className="font-display text-[20px] text-navy font-medium leading-snug">
            {pub.title}
          </span>
        </div>
        <JournalName journal={pub.journal} journalNote={pub.journalNote} />
      </div>
      <div className="md:pl-[52px] mt-1 flex items-center gap-3">
        <span className="text-[15px] text-text/65 truncate">{pub.authors}</span>
        {pub.link && (
          <a
            href={pub.link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-mono text-[13px] uppercase tracking-[0.1em] px-2.5 py-0.5 rounded-full border border-border text-text/65 hover:text-navy hover:border-navy transition-colors shrink-0"
          >
            Link
            <svg className="w-3 h-3" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3.5 8.5L8.5 3.5M8.5 3.5H4.5M8.5 3.5V7.5"/></svg>
          </a>
        )}
      </div>
    </div>
  )
}

export default function Publications() {
  const [activeTab,    setActiveTab]    = useState('selected')
  const [showFlipbook, setShowFlipbook] = useState(false)
  const [pulseBrowse,  setPulseBrowse]  = useState(false)

  // Pulse Browse tab each time Publications enters view
  useEffect(() => {
    const section = document.getElementById('publications')
    if (!section) return
    const observer = new IntersectionObserver((entries) => {
      setPulseBrowse(entries[0].isIntersecting)
    }, { threshold: 0.05 })
    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  const dataMap = {
    selected,
    original: originalArticles,
    reviews,
  }

  const items = dataMap[activeTab]

  return (
    <section id="publications" className="py-24 bg-bg-soft px-6">
      <div className="max-w-5xl mx-auto">
        {/* Section label */}
        <TypewriterLabel text="Publications" className="mb-10" />

        {/* Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="flex flex-wrap items-center gap-x-5 gap-y-2 mb-10"
        >
          {tabs.map((tab) => {
            if (tab.key === 'browse') {
              return (
                <button
                  key={tab.key}
                  onClick={() => {
                    setShowFlipbook(true)
                    if (typeof window.gtag === 'function') window.gtag('event', 'flipbook_open', { event_category: 'publications' })
                  }}
                  className="pub-browse-btn font-mono text-[14px] uppercase tracking-[0.12em] whitespace-nowrap"
                  style={pulseBrowse ? { animation: 'browse-pulse 2s ease 2' } : {}}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'inline', verticalAlign: 'middle', marginRight: 5, marginBottom: 1 }}>
                    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>
                    <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
                  </svg>
                  {tab.label}
                </button>
              )
            }
            return (
              <button
                key={tab.key}
                type="button"
                aria-pressed={activeTab === tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`font-mono text-[14px] uppercase tracking-[0.12em] pb-1 transition-all whitespace-nowrap ${
                  activeTab === tab.key
                    ? 'text-navy border-b-2 border-navy'
                    : 'text-text/65 hover:text-navy'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </motion.div>

        {/* Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            {activeTab === 'selected' ? (
              <div className="space-y-5">
                {items.map((pub) => (
                  <SelectedCard key={pub.id} pub={pub} />
                ))}
              </div>
            ) : (
              <div>
                {items.map((pub) => (
                  <CompactRow key={pub.id} pub={pub} />
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Flipbook overlay */}
        {showFlipbook && (
          <Suspense fallback={null}>
            <PublicationFlipbook onClose={() => setShowFlipbook(false)} />
          </Suspense>
        )}

        {/* Bottom links */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-16 flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <a
            href="https://scholar.google.com/citations?user=35_IIHgAAAAJ&hl=en"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full border border-border text-navy font-mono text-[16px] tracking-[0.08em] hover:bg-navy/5 hover:border-navy/30 transition-all"
          >
            <svg className="w-4 h-4 text-navy/60 group-hover:text-navy transition-colors" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.62 48.62 0 0 1 12 20.904a48.62 48.62 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.636 50.636 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0 1 12 13.489a50.702 50.702 0 0 1 7.74-3.342M6.75 15a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm0 0v-3.675A55.378 55.378 0 0 1 12 8.443m-7.007 11.55A5.981 5.981 0 0 0 6.75 15.75v-1.5" />
            </svg>
            Google Scholar
            <span className="text-navy/40 group-hover:text-navy transition-colors">&rarr;</span>
          </a>
          <a
            href="https://plantae.org/?s=tatsuya+nobori+-Weekly+-Webinar"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full border border-border text-navy font-mono text-[16px] tracking-[0.08em] hover:bg-navy/5 hover:border-navy/30 transition-all"
          >
            <svg className="w-4 h-4 text-navy/60 group-hover:text-navy transition-colors" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
            </svg>
            Plant Science Research Weekly
            <span className="text-navy/40 group-hover:text-navy transition-colors">&rarr;</span>
          </a>
        </motion.div>
      </div>

      <style>{`
        .pub-browse-btn {
          display: inline-flex;
          align-items: center;
          padding: 6px 14px;
          border-radius: 20px;
          background: rgba(107,143,107,0.15);
          color: #2E3A5C;
          border: none;
          cursor: pointer;
          transition: background 0.2s ease;
        }
        .pub-browse-btn:hover {
          background: rgba(107,143,107,0.25);
          animation: none;
        }
        @keyframes browse-pulse {
          0%, 100% { background: rgba(107,143,107,0.15); }
          50%       { background: rgba(107,143,107,0.30); }
        }
      `}</style>
    </section>
  )
}
