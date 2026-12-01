import { useState, useEffect, useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { useCellField } from '../hooks/useCellField'
import { recruiting, expressionsOfInterest } from '../data/recruiting'
import CellField from './CellField'

// The still is the animation's first frame, so swapping one for the other is seamless.
const LOGO_STILL = import.meta.env.BASE_URL + 'images/lab-logo.webp'
const LOGO_ANIMATED = import.meta.env.BASE_URL + 'images/lab-logo-animated.webp'

// The animation is ~0.75 MB: skip it for visitors who asked for less data or motion.
function wantsAnimatedLogo() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  const conn = navigator.connection
  return !(conn?.saveData || /2g$/.test(conn?.effectiveType ?? ''))
}

export default function Hero() {
  const sectionRef = useRef(null)
  const reduced = useReducedMotion()
  const cellField = useCellField()
  // typeof guard: this component is also rendered to static HTML at build time
  const alreadyLoaded = typeof sessionStorage !== 'undefined' && !!sessionStorage.getItem('nobori-loaded')
  const [logoReady, setLogoReady] = useState(alreadyLoaded)
  const [animatedReady, setAnimatedReady] = useState(false)

  // Show the light still logo first; fetch the animated one only after the page
  // has loaded so it never competes with first paint on slow connections.
  useEffect(() => {
    if (!wantsAnimatedLogo()) return
    let cancelled = false
    const fetchAnimated = () => {
      const img = new Image()
      img.onload = () => { if (!cancelled) setAnimatedReady(true) }
      img.src = LOGO_ANIMATED
    }
    if (document.readyState === 'complete') fetchAnimated()
    else window.addEventListener('load', fetchAnimated, { once: true })
    return () => {
      cancelled = true
      window.removeEventListener('load', fetchAnimated)
    }
  }, [])

  useEffect(() => {
    if (logoReady) return
    const handler = () => setLogoReady(true)
    window.addEventListener('hero-logo-ready', handler)
    // Fallback: check if loading already completed (reduced motion / race)
    if (sessionStorage.getItem('nobori-loaded')) handler()
    return () => window.removeEventListener('hero-logo-ready', handler)
  }, [logoReady])

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  })

  // Hero parallax: subtle depth, not a disappearing act
  const logoScale = useTransform(scrollYProgress, [0, 1], [1, 0.94])
  const logoOpacity = useTransform(scrollYProgress, [0.4, 0.9], [1, 0.1])
  const logoY = useTransform(scrollYProgress, [0, 1], [0, 30])
  const taglineY = useTransform(scrollYProgress, [0, 1], [0, 15])
  const contentOpacity = useTransform(scrollYProgress, [0.5, 0.9], [1, 0.1])

  const parallax = !reduced

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative isolate min-h-screen flex flex-col items-center justify-center bg-bg px-6"
    >
      {/* Background field of cells — reacts to the pointer, sits behind everything.
          Off by default; a hidden option in the search palette turns it on. */}
      {cellField && <CellField />}

      {/* Logo — hidden until loading screen logo arrives */}
      <div
        className="mb-10"
        style={{
          opacity: logoReady ? 1 : 0,
          transition: 'opacity 250ms ease-out',
        }}
      >
        <motion.div
          initial={alreadyLoaded ? { opacity: 0, scale: 0.92 } : false}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
          style={parallax ? { scale: logoScale, opacity: logoOpacity, y: logoY, willChange: 'transform, opacity' } : undefined}
          // multiply: the logo file has a white background; this lets the page
          // colour (and the cell field) show through instead of a white square.
          className="relative mix-blend-multiply"
        >
          {/* Warm radial glow */}
          <div
            className="absolute inset-0 rounded-full blur-[60px] -z-10 scale-110"
            style={{ background: 'radial-gradient(circle, rgba(232,228,216,0.5) 0%, transparent 70%)' }}
          />
          {/* The logo is the page's h1 */}
          <h1>
            <img
              data-hero-logo
              src={animatedReady && !reduced ? LOGO_ANIMATED : LOGO_STILL}
              alt="Nobori Lab"
              width={1000}
              height={1000}
              className="w-[min(500px,calc(100vw-3rem))] h-auto"
            />
          </h1>
        </motion.div>
      </div>

      {/* Tagline */}
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.4 }}
        style={parallax ? { y: taglineY, opacity: contentOpacity, willChange: 'transform, opacity' } : undefined}
        className="font-display text-[clamp(1.1rem,3vw,1.5rem)] text-text/70 text-center max-w-2xl leading-relaxed italic"
      >
        Decoding the molecular and cellular basis of plant-microbe interactions
      </motion.p>

      {/* Institution */}
      <motion.p
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.6 }}
        style={parallax ? { opacity: contentOpacity, willChange: 'opacity' } : undefined}
        className="mt-3 font-mono text-sm uppercase tracking-[0.1em] sm:tracking-[0.2em] text-text/65 text-center"
      >
        <span className="sm:hidden">The Sainsbury Laboratory<br />Norwich, UK</span>
        <span className="hidden sm:inline">The Sainsbury Laboratory &middot; Norwich, UK</span>
      </motion.p>

      {/* Group leader link */}
      <motion.a
        href="#cv"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.8 }}
        style={parallax ? { opacity: contentOpacity, willChange: 'opacity' } : undefined}
        className="group/pi mt-10 inline-flex items-center gap-1.5 font-display text-[18px] italic text-navy no-underline transition-colors relative"
      >
        <span className="relative">
          Tatsuya Nobori, Group Leader
          <span className="absolute left-0 -bottom-0.5 h-px bg-navy w-0 group-hover/pi:w-full transition-all duration-300 ease-out" />
        </span>
        <span aria-hidden="true" className="inline-block text-[14px] transition-transform duration-300 ease-out group-hover/pi:translate-x-1">
          &rarr;
        </span>
      </motion.a>

      {/* Recruiting announcement — remove via active flag in data/recruiting.js */}
      {recruiting.active && (
        <motion.a
          href="#join"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.0 }}
          style={parallax ? { opacity: contentOpacity, willChange: 'opacity' } : undefined}
          className="mt-6 inline-flex items-center gap-2 rounded-full border border-coral/40 bg-coral/5 px-4 py-1.5 font-mono text-[13px] uppercase tracking-[0.1em] text-navy hover:bg-coral/15 transition-colors text-center"
        >
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-coral" aria-hidden="true" />
          {recruiting.shortText} <span aria-hidden="true">&rarr;</span>
        </motion.a>
      )}

      {/* Expressions of interest — remove via active flag in data/recruiting.js */}
      {expressionsOfInterest.active && (
        <motion.a
          href="#join-eoi"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: recruiting.active ? 1.15 : 1.0 }}
          style={parallax ? { opacity: contentOpacity, willChange: 'opacity' } : undefined}
          className={`${recruiting.active ? 'mt-3' : 'mt-6'} inline-flex items-center gap-2 rounded-full border border-sage/50 bg-sage/10 px-4 py-1.5 font-mono text-[13px] uppercase tracking-[0.1em] text-navy hover:bg-sage/20 transition-colors text-center`}
        >
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-sage" aria-hidden="true" />
          {expressionsOfInterest.shortText} <span aria-hidden="true">&rarr;</span>
        </motion.a>
      )}

      {/* Scroll indicator — desktop only, and only where the window is tall
          enough that it does not sit on top of the links above it */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4 }}
        style={parallax ? { opacity: contentOpacity, willChange: 'opacity' } : undefined}
        className="absolute bottom-10 hidden md:[@media(min-height:900px)]:block"
        aria-hidden="true"
      >
        <motion.div
          animate={reduced ? undefined : { y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-5 h-8 border-2 border-text/20 rounded-full flex justify-center pt-1.5"
        >
          <div className="w-1 h-2 bg-text/30 rounded-full" />
        </motion.div>
      </motion.div>
    </section>
  )
}
