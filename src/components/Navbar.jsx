import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { recruiting, expressionsOfInterest } from '../data/recruiting'
import { navLinks } from '../data/nav'

const openSearch = () => window.dispatchEvent(new Event('open-command-palette'))

function SearchIcon() {
  return (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path strokeLinecap="round" d="m20 20-3.5-3.5" />
    </svg>
  )
}


export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('hero')
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Scrollspy: track the section[id] with the highest intersection ratio
  useEffect(() => {
    const sections = document.querySelectorAll('section[id]')
    if (!sections.length) return

    const ratios = {}
    const thresholds = Array.from({ length: 21 }, (_, i) => i * 0.05)

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        ratios[entry.target.id] = entry.intersectionRatio
      })
      const best = Object.entries(ratios).reduce(
        (acc, [id, ratio]) => (ratio > acc[1] ? [id, ratio] : acc),
        ['', -1]
      )
      if (best[0]) setActiveSection(best[0])
    }, { threshold: thresholds })

    sections.forEach((s) => observer.observe(s))
    return () => observer.disconnect()
  }, [])

  // Esc closes the mobile menu
  useEffect(() => {
    if (!mobileOpen) return
    const onKey = (e) => { if (e.key === 'Escape') setMobileOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mobileOpen])

  return (
    <motion.nav
      aria-label="Main"
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-bg/90 backdrop-blur-md shadow-sm border-b border-border'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <a
          href="#hero"
          className="font-logo text-xl font-light uppercase tracking-[0.2em] text-navy whitespace-nowrap shrink-0"
        >
          Nobori Lab
        </a>

        {/* Desktop */}
        <div className="hidden lg:flex items-center gap-3 xl:gap-4">
          {navLinks.map((link) => {
            const sectionId = link.href.replace('#', '')
            const isActive = activeSection === sectionId
            return (
              <a
                key={link.href}
                href={link.href}
                aria-current={isActive ? 'location' : undefined}
                className={`relative font-mono text-[12px] xl:text-[13px] uppercase tracking-[0.1em] transition-colors duration-200 whitespace-nowrap pb-1 ${
                  isActive ? 'text-navy' : 'text-text/60 hover:text-navy'
                }`}
              >
                {link.label}
                {isActive && (
                  reducedMotion
                    ? <span className="absolute bottom-0 left-0 right-0 h-[2px] rounded-full bg-gradient-to-r from-sage to-navy" />
                    : <motion.span
                        layoutId="navUnderline"
                        className="absolute bottom-0 left-0 right-0 h-[2px] rounded-full bg-gradient-to-r from-sage to-navy"
                        transition={{ duration: 0.25, ease: 'easeOut' }}
                      />
                )}
              </a>
            )
          })}
          <button
            type="button"
            onClick={openSearch}
            aria-label="Search the site"
            title="Search (⌘K or /)"
            className="flex items-center gap-1.5 rounded-full p-1.5 text-text/50 hover:text-navy hover:bg-navy/5 transition-colors"
          >
            <SearchIcon />
            <kbd className="hidden xl:inline font-mono text-[11px] tracking-[0.05em] text-text/40">⌘K</kbd>
          </button>
          {(recruiting.active || expressionsOfInterest.active) && (
            <a
              href="#join"
              className="ml-1 whitespace-nowrap rounded-full border border-coral/40 bg-coral/10 px-2.5 xl:px-3 py-1 font-mono text-[12px] xl:text-[13px] uppercase tracking-[0.1em] text-navy hover:bg-coral/20 transition-colors"
            >
              Join Us
            </a>
          )}
        </div>

        {/* Mobile: search + menu toggle */}
        <div className="lg:hidden flex items-center gap-1">
          <button
            type="button"
            onClick={openSearch}
            aria-label="Search the site"
            className="p-2 text-text/70"
          >
            <SearchIcon />
          </button>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            type="button"
            className="flex flex-col gap-1.5 p-2"
            aria-label="Menu"
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
          >
            <span
              className={`block w-5 h-0.5 bg-text transition-transform ${
                mobileOpen ? 'rotate-45 translate-y-2' : ''
              }`}
            />
            <span
              className={`block w-5 h-0.5 bg-text transition-opacity ${
                mobileOpen ? 'opacity-0' : ''
              }`}
            />
            <span
              className={`block w-5 h-0.5 bg-text transition-transform ${
                mobileOpen ? '-rotate-45 -translate-y-2' : ''
              }`}
            />
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-bg/95 backdrop-blur-md border-b border-border overflow-hidden"
          >
            <div className="px-6 py-4 flex flex-col gap-4">
              {navLinks.map((link) => {
                const sectionId = link.href.replace('#', '')
                const isActive = activeSection === sectionId
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    aria-current={isActive ? 'location' : undefined}
                    onClick={() => {
                      setMobileOpen(false)
                      setTimeout(() => {
                        const el = document.getElementById(sectionId)
                        if (el) {
                          el.scrollIntoView({ behavior: 'smooth', block: 'start' })
                        }
                        window.location.hash = sectionId
                      }, 300)
                    }}
                    className={`font-mono text-base uppercase tracking-widest transition-colors ${
                      isActive
                        ? 'text-navy font-medium'
                        : 'text-text/70 hover:text-navy'
                    }`}
                  >
                    {link.label}
                  </a>
                )
              })}
              {(recruiting.active || expressionsOfInterest.active) && (
                <a
                  href="#join"
                  onClick={() => {
                    setMobileOpen(false)
                    setTimeout(() => {
                      const el = document.getElementById('join')
                      if (el) {
                        el.scrollIntoView({ behavior: 'smooth', block: 'start' })
                      }
                      window.location.hash = 'join'
                    }, 300)
                  }}
                  className="self-start rounded-full border border-coral/40 bg-coral/10 px-4 py-1.5 font-mono text-base uppercase tracking-widest text-navy"
                >
                  Join Us
                </a>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  )
}
