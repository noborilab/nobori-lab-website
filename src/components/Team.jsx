import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { teamMembers, alumni } from '../data/team'
import { recruiting, expressionsOfInterest } from '../data/recruiting'
import memberBios from '../data/memberBios.json'
import TypewriterLabel from './TypewriterLabel'
import TeamBioPopover from './TeamBioPopover'
import OriginsMap from './OriginsMap'
import { thumbUrl } from '../lib/thumbs'
import { useReducedMotion } from '../hooks/useReducedMotion'

// Members with an approved bio get a click/tap popover; others render unchanged.
function bioFor(id) {
  const b = memberBios[String(id)]
  if (!b) return null
  const hasContent = (Array.isArray(b.qa) && b.qa.length) || (Array.isArray(b.bio) && b.bio.length)
  return hasContent ? b : null
}

// ─── Constants ────────────────────────────────────────────────────────────────
const HS_RADIUS   = 40
const HS_DIAM     = 80
const FRICTION    = 0.999
const ROT_FRIC    = 0.996
const RESTITUTION = 1.0
const DROP_MARGIN = 24
const INIT_SPEED  = 1.92

// ─── Confetti ─────────────────────────────────────────────────────────────────
function Confetti() {
  const COLORS = ['#6B8F6B', '#2E3A5C', '#E07B6A', '#F5F0E8', '#A8C5A0']
  const [particles] = useState(() => {
    return Array.from({ length: 50 }, (_, i) => {
      const left   = 10 + Math.random() * 80
      const tx     = (Math.random() - 0.5) * 400
      const ty     = 200 + Math.random() * 300
      const rot    = (Math.random() - 0.5) * 1440
      const size   = 5 + Math.random() * 7
      const color  = COLORS[Math.floor(Math.random() * COLORS.length)]
      const delay  = Math.random() * 0.6
      const dur    = 1.2 + Math.random() * 0.8
      const circle = Math.random() > 0.5
      return { i, left, tx, ty, rot, size, color, delay, dur, circle }
    })
  })

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 50 }}>
      {particles.map(p => (
        <div
          key={p.i}
          style={{
            position: 'absolute',
            left: `${p.left}%`,
            top: '30%',
            width:  p.circle ? p.size : p.size * 0.7,
            height: p.circle ? p.size : p.size * 1.6,
            borderRadius: p.circle ? '50%' : 2,
            background: p.color,
            '--tx': `${p.tx}px`,
            '--ty': `${p.ty}px`,
            '--rot': `${p.rot}deg`,
            animation: `confetti-fly ${p.dur}s ease-out ${p.delay}s forwards`,
            opacity: 0,
          }}
        />
      ))}
    </div>
  )
}

// ─── Expressions of interest card ─────────────────────────────────────────────
// Collapsed by default: the full text is long, so only the teaser shows until
// the visitor opts in. Active flag and short fields live in data/recruiting.js.
function ExpressionsOfInterestCard() {
  const [open, setOpen] = useState(false)
  const reduced = useReducedMotion()
  return (
    <div
      id="join-eoi"
      className="mb-6 scroll-mt-24 rounded-lg border border-sage/40 bg-sage/5 p-4 md:p-5"
    >
      <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-sage-ink">
        We&rsquo;re hiring &middot; {expressionsOfInterest.code}
      </p>
      <h4 className="mt-1.5 font-display text-[21px] font-semibold text-navy leading-snug">
        {expressionsOfInterest.title}
      </h4>
      <p className="mt-2 text-[16px] text-text/65 leading-relaxed">
        We&rsquo;re looking for someone with a strong background in regulatory
        genomics or machine learning. We welcome inquiries from people at any
        career stage. No plant biology background is required.
      </p>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="join-eoi-details"
        className="mt-3 inline-flex items-center gap-1.5 font-mono text-[13px] uppercase tracking-[0.1em] text-navy underline underline-offset-4 hover:text-sage-ink transition-colors"
      >
        {open ? 'Hide details' : 'Read the full details'}
        <span
          aria-hidden="true"
          className={`inline-block transition-transform duration-300 ${open ? 'rotate-90' : ''}`}
        >
          &rarr;
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id="join-eoi-details"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.35, ease: 'easeOut' }}
            className="overflow-hidden"
          >
            <div className="pt-4 space-y-3 text-[16px] text-text/65 leading-relaxed">
              <p>
                We are building predictive models to understand how gene
                regulation shapes plant immune cell states. For example, what
                makes the same regulatory sequence active in one cell state but
                not another? Can we predict which sequence changes would alter
                that pattern? You&rsquo;ll have room to develop your own
                questions and work with experimental colleagues to test
                predictions and help shape what we measure next.
              </p>
              <p>
                We have a growing collection of single-cell, spatial and
                regulatory genomics datasets, many of them unpublished, and
                dedicated GPUs for model development. We work mainly in{' '}
                <em>Arabidopsis</em> and are expanding into crops.
              </p>
              <p>
                We have funding to recruit and are flexible about the role and
                research focus. We&rsquo;d be happy to discuss how these could
                fit your experience and interests.
                {recruiting.active &&
                  ' This opportunity is separate from the advertised position above.'}
              </p>
              <p>
                If you&rsquo;re interested, please{' '}
                <a
                  href="mailto:tatsuya.nobori@tsl.ac.uk?subject=REGGEN-2026%20%E2%80%93%20%5BYour%20name%5D"
                  className="text-navy underline underline-offset-2 hover:text-sage-ink transition-colors"
                >
                  email your CV to Tatsuya
                </a>{' '}
                with the subject line{' '}
                <span className="font-mono text-[14px] text-navy whitespace-nowrap">
                  REGGEN-2026 &ndash; [Your name]
                </span>
                . In a short email, please cover both points below.
              </p>
              <ul className="space-y-2 pl-5">
                <li className="list-disc">
                  <span className="text-navy font-medium">
                    A project you contributed to.
                  </span>{' '}
                  What question were you trying to answer, what was your
                  contribution, and what was one decision you made that shaped
                  the work? Please include a link to code, a paper or another
                  example of your work if available.
                </li>
                <li className="list-disc">
                  <span className="text-navy font-medium">
                    What you&rsquo;d like to do next.
                  </span>{' '}
                  What would you like to investigate or learn? Please also tell
                  us what kind of opportunity you&rsquo;re looking for and when
                  you might be available.
                </li>
              </ul>
              <p className="text-[14px] text-text/65 italic">
                A formal research proposal is not needed.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── MemberCard ───────────────────────────────────────────────────────────────
function MemberCard({ member, hasBio = false }) {
  return (
    <>
      <div className="relative w-[72px] h-[72px] mx-auto">
        <div className={`w-full h-full rounded-full bg-border/30 flex items-center justify-center overflow-hidden${hasBio ? ' bio-photo' : ''}`}>
          {member.image ? (
            <img
              src={thumbUrl(member.image)}
              alt={member.name}
              loading="lazy"
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="font-display text-xl text-navy/30">{member.initials}</span>
          )}
        </div>
        {hasBio && (
          <span
            aria-hidden="true"
            className="bio-dot absolute bottom-1 right-1 w-[9px] h-[9px] rounded-full bg-sage ring-2 ring-bg"
          />
        )}
      </div>
      <h3 className="mt-2.5 font-display text-[19px] font-semibold text-navy leading-tight">
        {member.name}
      </h3>
      {member.role && (
        <p className="mt-0.5 font-mono text-[11px] uppercase tracking-[0.15em] text-sage-ink">
          {member.role}
        </p>
      )}
    </>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────
function trackGame(eventName, extra = {}) {
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', eventName, { event_category: 'team_game', ...extra })
  }
}

export default function Team() {
  const reduced = useReducedMotion()

  const [gameState, setGameState] = useState('idle')   // 'idle' | 'playing' | 'complete'
  const [matched,   setMatched]   = useState(new Set())
  const [isDesktop, setIsDesktop] = useState(false)
  const [gaveUp,    setGaveUp]    = useState(false)
  const [gameCfg,   setGameCfg]   = useState({ r: HS_RADIUS, diam: HS_DIAM, mobile: false })

  // Refs — physics state (no re-renders per frame)
  const activeRef       = useRef(false)
  const rafRef          = useRef(null)
  const containerRef    = useRef(null)
  const containerSize   = useRef({ w: 0, h: 0 })
  const headshotsRef    = useRef([])   // { memberId, x, y, vx, vy, rot, rotV, r, placed, dragging }
  const slotsRef        = useRef([])   // { memberId, x, y, w, h, circleCx, circleCy, matched }
  const hsNodeRefs      = useRef([])   // DOM refs for floating headshot divs
  const slotNodeRefs    = useRef([])   // DOM refs for slot divs
  const idleNodeRefs    = useRef([])   // DOM refs for normal grid cards
  const lastFrameTime   = useRef(null) // for delta-time framerate-independent physics
  const lastTapRef      = useRef(0)    // for double-tap detection on mobile
  const bioTimerRef     = useRef(null) // delays single-click bio open so dblclick can cancel it

  const isPlaying = gameState === 'playing' || gameState === 'complete'

  // ── Bio popover state ─────────────────────────────────────────────────────────
  const [openBio, setOpenBio] = useState(null) // { id, triggerEl } | null

  function openBioFor(member, triggerEl) {
    if (isPlaying) return
    if (!bioFor(member.id)) return
    setOpenBio({ id: member.id, triggerEl })
  }

  function closeBio(refocus = true) {
    const el = openBio?.triggerEl
    setOpenBio(null)
    if (refocus && el) requestAnimationFrame(() => el.focus())
  }

  // Game and popover are mutually exclusive — starting the game dismisses any bio.
  useEffect(() => {
    if (isPlaying && openBio) closeBio(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying])

  // Detect pointer device once
  useEffect(() => {
    setIsDesktop(window.matchMedia('(pointer: fine)').matches)
  }, [])

  // Cleanup on unmount
  useEffect(() => () => {
    activeRef.current = false
    cancelAnimationFrame(rafRef.current)
    clearTimeout(bioTimerRef.current)
  }, [])

  // ── Activate ────────────────────────────────────────────────────────────────
  function activate() {
    if (gameState !== 'idle' || reduced) return
    const container = containerRef.current
    if (!container) return

    const isMobile = !window.matchMedia('(pointer: fine)').matches
    const r    = isMobile ? 30 : HS_RADIUS
    const diam = r * 2

    const cRect = container.getBoundingClientRect()
    const cW = cRect.width
    const cH = cRect.height

    // Row-based minimum: ensures all slots always fit regardless of viewport
    const cols      = isMobile ? 3 : 5
    const rows      = Math.ceil(teamMembers.length / cols)
    const CARD_H    = 130  // photo 72px + text ~58px
    const ROW_GAP   = 32   // gap-y-8
    const minFromRows = rows * CARD_H + (rows - 1) * ROW_GAP + 100

    const containerH = isMobile
      ? Math.max(minFromRows, window.innerHeight - 150, 400)
      : Math.max(cH + 150, minFromRows, 500)
    containerSize.current = { w: cW, h: containerH }

    const slots = []
    const headshots = []

    teamMembers.forEach((member, i) => {
      const node = idleNodeRefs.current[i]
      if (!node) return
      const nr = node.getBoundingClientRect()
      const sx = nr.left - cRect.left
      const sy = nr.top  - cRect.top
      const sw = nr.width
      const sh = nr.height

      const circleCx = sx + sw / 2
      const circleCy = sy + r

      slots.push({ memberId: member.id, x: sx, y: sy, w: sw, h: sh, circleCx, circleCy, matched: false })

      // All headshots start nearly still — Tatsuya launches after the power-up
      const angle = Math.random() * Math.PI * 2
      const drift = 0.25 * Math.random()
      const vx    = Math.cos(angle) * drift
      const vy    = Math.sin(angle) * drift
      const rotV  = (Math.random() - 0.5) * 0.08

      // Tatsuya (first member) gets 3s drop immunity; all others get 2s
      const noDropUntil = Date.now() + (member.id === 1 ? 3000 : 2000)

      headshots.push({
        memberId: member.id,
        x: circleCx,
        y: circleCy,
        vx, vy, rot: 0, rotV,
        r,
        placed: false,
        dragging: false,
        noDropUntil,
      })
    })

    slotsRef.current     = slots
    headshotsRef.current = headshots
    activeRef.current    = true
    setGameCfg({ r, diam, mobile: isMobile, height: containerH })
    setMatched(new Set())
    setGameState('playing')
    trackGame('game_start')
  }

  // Double-tap handler for mobile activation
  function handleTap() {
    const now = Date.now()
    if (now - lastTapRef.current < 320) activate()
    lastTapRef.current = now
  }

  // ── Start physics loop + billiard-break sequence when gameState → 'playing' ─
  useEffect(() => {
    if (gameState !== 'playing') return
    startLoop()

    // Power-up: Tatsuya's headshot pulses for 500ms, then launches toward cluster
    const tatsuNode = hsNodeRefs.current[0]
    if (tatsuNode) {
      tatsuNode.style.animation = 'hs-powerup 0.55s ease forwards'
      setTimeout(() => {
        if (!activeRef.current) return
        if (tatsuNode) tatsuNode.style.animation = ''
        const tatsu = headshotsRef.current[0]
        if (!tatsu) return
        // Aim at the centroid of all other headshots
        const others = headshotsRef.current.slice(1)
        const avgX = others.reduce((s, h) => s + h.x, 0) / (others.length || 1)
        const avgY = others.reduce((s, h) => s + h.y, 0) / (others.length || 1)
        const dx = avgX - tatsu.x, dy = avgY - tatsu.y
        const dist = Math.sqrt(dx * dx + dy * dy) || 1
        const launchSpeed = gameCfg.mobile ? 14 : 11
        tatsu.vx   = (dx / dist) * launchSpeed
        tatsu.vy   = (dy / dist) * launchSpeed
        tatsu.rotV = 1.5
      }, 550)
    }

    return () => { activeRef.current = false; cancelAnimationFrame(rafRef.current) }
  }, [gameState]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Completion check ──────────────────────────────────────────────────────
  useEffect(() => {
    if (matched.size === teamMembers.length && gameState === 'playing') {
      setGameState('complete')
      trackGame('game_complete')
      setTimeout(() => deactivate(), 3200)
    }
  }, [matched, gameState])

  // ── Physics step (delta-time: framerate-independent) ─────────────────────
  function step(timestamp) {
    // dt = elapsed frames at 60fps; clamped to 3 to absorb tab-hidden spikes
    const prev = lastFrameTime.current
    const dt   = prev !== null ? Math.min((timestamp - prev) / 16.667, 3) : 1
    lastFrameTime.current = timestamp

    const hs = headshotsRef.current
    const { w: CW, h: CH } = containerSize.current

    for (let i = 0; i < hs.length; i++) {
      const c = hs[i]
      if (c.placed || c.dragging) continue

      c.x   += c.vx * dt;  c.y   += c.vy * dt;  c.rot += c.rotV * dt
      // Framerate-independent exponential friction
      c.vx  *= Math.pow(FRICTION,  dt)
      c.vy  *= Math.pow(FRICTION,  dt)
      c.rotV *= Math.pow(ROT_FRIC, dt)

      // Wall bounces — impulse, no dt needed
      if (c.x - c.r < 0)       { c.x = c.r;      c.vx =  Math.abs(c.vx);  c.rotV -= c.vy * 0.05 }
      if (c.y - c.r < 0)       { c.y = c.r;      c.vy =  Math.abs(c.vy);  c.rotV += c.vx * 0.05 }
      if (c.x + c.r > CW)      { c.x = CW - c.r; c.vx = -Math.abs(c.vx);  c.rotV += c.vy * 0.05 }
      if (c.y + c.r > CH)      { c.y = CH - c.r; c.vy = -Math.abs(c.vy);  c.rotV -= c.vx * 0.05 }
    }

    // Circle-circle elastic collisions — impulse, no dt needed
    for (let i = 0; i < hs.length; i++) {
      for (let j = i + 1; j < hs.length; j++) {
        const a = hs[i], b = hs[j]
        if (a.placed || b.placed || a.dragging || b.dragging) continue
        const dx   = b.x - a.x
        const dy   = b.y - a.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        const minD = a.r + b.r
        if (dist >= minD || dist === 0) continue
        const nx  = dx / dist
        const ny  = dy / dist
        const dot = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny
        if (dot <= 0) continue
        a.vx -= dot * nx;  a.vy -= dot * ny
        b.vx += dot * nx;  b.vy += dot * ny
        const overlap = (minD - dist) / 2 + 0.5
        a.x -= nx * overlap;  a.y -= ny * overlap
        b.x += nx * overlap;  b.y += ny * overlap
        const tang = (a.vx - b.vx) * (-ny) + (a.vy - b.vy) * nx
        a.rotV += tang * 0.06
        b.rotV -= tang * 0.06
      }
    }

    // Velocity-based tilt
    for (let i = 0; i < hs.length; i++) {
      const c = hs[i]
      if (c.placed || c.dragging) continue
      if (Math.abs(c.rotV) < 0.3) {
        const target = Math.max(-12, Math.min(12, c.vx * 1.8))
        c.rot += (target - c.rot) * 0.04 * dt
      }
    }

    // Write to DOM
    for (let i = 0; i < hs.length; i++) {
      const node = hsNodeRefs.current[i]
      if (!node) continue
      const { x, y, rot, r: hr } = hs[i]
      node.style.transform = `translate(${x - hr}px, ${y - hr}px) rotate(${rot}deg)`
    }
  }

  function startLoop() {
    lastFrameTime.current = null
    function loop(timestamp) {
      if (!activeRef.current) return
      step(timestamp)
      rafRef.current = requestAnimationFrame(loop)
    }
    rafRef.current = requestAnimationFrame(loop)
  }

  // ── Drag ──────────────────────────────────────────────────────────────────
  function startDrag(idx, clientX, clientY, isTouch = false) {
    const hs = headshotsRef.current[idx]
    if (!hs || hs.placed) return
    hs.dragging = true
    hs.vx = 0; hs.vy = 0

    const node = hsNodeRefs.current[idx]
    if (node) { node.style.zIndex = '100'; node.style.cursor = 'grabbing' }

    let cx = clientX, cy = clientY
    const hist = [{ x: clientX, y: clientY, t: performance.now() }]
    const hr = hs.r

    function onMove(e) {
      if (isTouch) e.preventDefault()
      const pt = isTouch ? e.touches[0] : e
      const nx = pt.clientX, ny = pt.clientY
      hs.x += nx - cx;  hs.y += ny - cy
      cx = nx;  cy = ny
      hist.push({ x: nx, y: ny, t: performance.now() })
      if (hist.length > 8) hist.shift()
      if (node) node.style.transform = `translate(${hs.x - hr}px, ${hs.y - hr}px) rotate(${hs.rot}deg)`
    }

    function onUp() {
      if (node) { node.style.zIndex = '10'; node.style.cursor = 'grab' }
      hs.dragging = false

      // Check drop zones (suppressed during initial chaos phase)
      let dropped = false
      const slots = slotsRef.current
      if (Date.now() < hs.noDropUntil) {
        // Too early — just flick away, no match possible yet
        hs.vx = (Math.random() - 0.5) * 3
        hs.vy = -2
      }
      for (let si = 0; si < slots.length && Date.now() >= hs.noDropUntil; si++) {
        const slot = slots[si]
        if (slot.matched) continue
        const inX = hs.x >= slot.x - DROP_MARGIN && hs.x <= slot.x + slot.w + DROP_MARGIN
        const inY = hs.y >= slot.y - DROP_MARGIN && hs.y <= slot.y + slot.h + DROP_MARGIN
        if (inX && inY) {
          if (hs.memberId === slot.memberId) {
            correctMatch(idx, si)
          } else {
            wrongMatch(idx, si)
          }
          dropped = true
          break
        }
      }

      if (!dropped) {
        // Flick velocity from history
        if (hist.length >= 2) {
          const a = hist[0], b = hist[hist.length - 1]
          const dt = Math.max((b.t - a.t) / 16, 1)
          hs.vx   = ((b.x - a.x) / dt) * 0.45
          hs.vy   = ((b.y - a.y) / dt) * 0.45
          hs.rotV = hs.vx * 0.12
        }
      }

      if (isTouch) {
        window.removeEventListener('touchmove', onMove)
        window.removeEventListener('touchend',  onUp)
      } else {
        window.removeEventListener('mousemove', onMove)
        window.removeEventListener('mouseup',   onUp)
      }
    }

    if (isTouch) {
      window.addEventListener('touchmove', onMove, { passive: false })
      window.addEventListener('touchend',  onUp)
    } else {
      window.addEventListener('mousemove', onMove)
      window.addEventListener('mouseup',   onUp)
    }
  }

  // ── Correct match ─────────────────────────────────────────────────────────
  function correctMatch(hsIdx, slotIdx) {
    const hs   = headshotsRef.current[hsIdx]
    const slot = slotsRef.current[slotIdx]
    hs.placed  = true
    hs.vx = 0; hs.vy = 0; hs.rotV = 0
    slot.matched = true
    hs.x = slot.circleCx
    hs.y = slot.circleCy
    hs.rot = 0

    const node = hsNodeRefs.current[hsIdx]
    if (node) {
      const cx = slot.circleCx - hs.r
      const cy = slot.circleCy - hs.r
      node.style.transition = 'transform 0.28s cubic-bezier(0.34,1.56,0.64,1)'
      node.style.transform  = `translate(${cx}px, ${cy}px) scale(1.25)`
      setTimeout(() => {
        node.style.transform  = `translate(${cx}px, ${cy}px) scale(1)`
        node.style.transition = 'transform 0.15s ease-out'
        setTimeout(() => { node.style.transition = '' }, 160)
      }, 280)
    }

    const memberId = hs.memberId
    const memberName = teamMembers.find(m => m.id === memberId)?.name
    trackGame('correct_match', { event_label: memberName })
    setTimeout(() => {
      setMatched(prev => { const n = new Set(prev); n.add(memberId); return n })
    }, 400)
  }

  // ── Wrong match ───────────────────────────────────────────────────────────
  function wrongMatch(hsIdx, slotIdx) {
    const hs = headshotsRef.current[hsIdx]
    hs.vx = (Math.random() - 0.5) * 3
    hs.vy = -2.5

    const circle = slotNodeRefs.current[slotIdx]?.querySelector('[data-slot-circle]')
    if (circle) {
      circle.style.borderColor = '#E07B6A'
      setTimeout(() => { circle.style.borderColor = '' }, 500)
    }
  }

  // ── Give up ───────────────────────────────────────────────────────────────
  function giveUp() {
    trackGame('game_give_up')
    setGaveUp(true)
    activeRef.current = false

    const hs    = headshotsRef.current
    const slots = slotsRef.current

    hs.forEach((h, hsIdx) => {
      if (h.placed) return
      const slot = slots.find(s => s.memberId === h.memberId)
      if (!slot) return
      h.placed     = true
      slot.matched = true
      h.vx = 0; h.vy = 0; h.rotV = 0

      const node = hsNodeRefs.current[hsIdx]
      if (node) {
        const cx = slot.circleCx - h.r
        const cy = slot.circleCy - h.r
        node.style.transition = 'transform 0.6s ease-out'
        node.style.transform  = `translate(${cx}px, ${cy}px) rotate(0deg)`
      }
    })

    setTimeout(() => {
      setMatched(new Set(teamMembers.map(m => m.id)))
    }, 680)
  }

  // ── Deactivate ────────────────────────────────────────────────────────────
  function deactivate() {
    trackGame('game_reset')
    activeRef.current = false
    cancelAnimationFrame(rafRef.current)
    setGameState('idle')
    setMatched(new Set())
    setGaveUp(false)
  }

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <section id="team" className="py-24 bg-bg-soft px-6"
      style={isPlaying ? { paddingBottom: `${gameCfg.height + 100}px` } : undefined}
    >
      <div className="max-w-5xl mx-auto">

        {/* Section label */}
        <div className="mb-10">
          <TypewriterLabel text="The Team" />
        </div>

        {/* Group page link */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-50px' }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="mb-12"
        >
          <a
            href="https://www.tsl.ac.uk/our-work/scientific-groups/tatsuya-nobori-group"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 font-mono text-sm uppercase tracking-[0.15em] text-navy hover:text-coral-ink transition-colors"
          >
            Visit our group page &rarr;
          </a>
        </motion.div>

        {/* Game controls bar */}
        {isPlaying && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 12,
            animation: 'team-fade-in 0.3s ease',
            ...(gameCfg.mobile ? {
              position: 'fixed', bottom: 20, left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 200,
              background: 'rgba(250,250,246,0.97)',
              backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)',
              padding: '10px 20px',
              borderRadius: 999,
              boxShadow: '0 4px 20px rgba(46,58,92,0.15)',
              whiteSpace: 'nowrap',
            } : {
              marginBottom: 20,
            }),
          }}>
            <span style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: 'italic', fontSize: 15, color: 'rgba(46,58,92,0.45)', flexGrow: 1 }}>
              Drag each face to its matching name
            </span>
            {gameState !== 'complete' && (
              <button
                onClick={giveUp}
                style={{
                  fontFamily: 'monospace', fontSize: 11, letterSpacing: '0.12em',
                  textTransform: 'uppercase', padding: '5px 16px', borderRadius: 999,
                  background: 'transparent', border: '1px solid rgba(224,123,106,0.5)',
                  color: 'rgba(224,123,106,0.75)', cursor: 'pointer',
                }}
              >
                Give up
              </button>
            )}
            <button
              onClick={deactivate}
              style={{
                fontFamily: 'monospace', fontSize: 11, letterSpacing: '0.12em',
                textTransform: 'uppercase', padding: '5px 16px', borderRadius: 999,
                background: 'transparent', border: '1px solid rgba(46,58,92,0.22)',
                color: 'rgba(46,58,92,0.50)', cursor: 'pointer',
              }}
            >
              Reset
            </button>
          </div>
        )}

        {/* Members area */}
        {isPlaying ? (
          /* ── Game layout ─────────────────────────────────────────────── */
          <div
            ref={containerRef}
            style={{ position: 'relative', height: containerSize.current.h }}
          >
            {/* Slots */}
            {slotsRef.current.map((slot, si) => {
              const member    = teamMembers.find(m => m.id === slot.memberId)
              const isMatched = matched.has(slot.memberId)
              return (
                <div
                  key={slot.memberId}
                  ref={el => { slotNodeRefs.current[si] = el }}
                  style={{
                    position: 'absolute',
                    left: slot.x,
                    top:  slot.y,
                    width: slot.w,
                    textAlign: 'center',
                  }}
                >
                  {/* Circle drop target */}
                  <div style={{ position: 'relative', display: 'inline-block' }}>
                    <div
                      data-slot-circle
                      style={{
                        width: gameCfg.diam, height: gameCfg.diam,
                        borderRadius: '50%',
                        border: `2px dashed ${isMatched ? '#6B8F6B' : 'rgba(46,58,92,0.22)'}`,
                        transition: 'border-color 0.3s ease',
                        overflow: 'hidden',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        margin: '0 auto',
                        background: isMatched ? 'transparent' : 'rgba(46,58,92,0.04)',
                      }}
                    >
                      {isMatched && member?.image && (
                        <img
                          src={thumbUrl(member.image)}
                          alt={member?.name}
                          style={{ width: '100%', height: '100%', objectFit: 'cover', animation: 'slot-match-in 0.3s ease-out' }}
                        />
                      )}
                    </div>
                    {/* Checkmark badge */}
                    {isMatched && (
                      <div style={{
                        position: 'absolute',
                        top: 0,
                        left: '50%',
                        '--badge-offset': `${gameCfg.r - 12}px`,
                        width: 20, height: 20,
                        borderRadius: '50%',
                        background: '#6B8F6B',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        animation: 'slot-check-in 0.3s cubic-bezier(0.34,1.56,0.64,1) forwards',
                      }}>
                        <span style={{ color: '#fff', fontSize: 11, lineHeight: 1 }}>✓</span>
                      </div>
                    )}
                  </div>

                  {/* Name + role */}
                  <div style={{ marginTop: 6 }}>
                    <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 19, fontWeight: 600, color: '#2E3A5C', lineHeight: 1.2 }}>
                      {member?.name}
                    </div>
                    {member?.role && (
                      <div style={{ fontFamily: 'monospace', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.15em', color: '#4C6E4C', marginTop: 2 }}>
                        {member.role}
                      </div>
                    )}
                  </div>
                </div>
              )
            })}

            {/* Floating headshots */}
            {headshotsRef.current.map((hs, i) => {
              if (matched.has(hs.memberId)) return null
              const member = teamMembers.find(m => m.id === hs.memberId)
              return (
                <div
                  key={hs.memberId}
                  ref={el => { hsNodeRefs.current[i] = el }}
                  style={{
                    position: 'absolute',
                    left: 0, top: 0,
                    width: gameCfg.diam, height: gameCfg.diam,
                    borderRadius: '50%',
                    overflow: 'hidden',
                    transform: `translate(${hs.x - gameCfg.r}px, ${hs.y - gameCfg.r}px)`,
                    boxShadow: '0 4px 16px rgba(0,0,0,0.18)',
                    border: '2px solid rgba(255,255,255,0.7)',
                    cursor: 'grab',
                    userSelect: 'none',
                    touchAction: 'manipulation',
                    willChange: 'transform',
                    zIndex: 10,
                  }}
                  onMouseDown={e => { e.preventDefault(); startDrag(i, e.clientX, e.clientY) }}
                  onTouchStart={e => { e.preventDefault(); startDrag(i, e.touches[0].clientX, e.touches[0].clientY, true) }}
                >
                  {member?.image ? (
                    <img
                      src={thumbUrl(member.image)}
                      alt=""
                      draggable={false}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', pointerEvents: 'none' }}
                    />
                  ) : (
                    <div style={{
                      width: '100%', height: '100%',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: 'rgba(46,58,92,0.15)',
                      fontFamily: "'Cormorant Garamond', serif", fontSize: 20, color: 'rgba(46,58,92,0.5)',
                    }}>
                      {member?.initials}
                    </div>
                  )}
                </div>
              )
            })}

            {/* Completion overlay */}
            {gameState === 'complete' && (
              <>
                {!gaveUp && <Confetti />}
                <div style={{
                  position: 'fixed',
                  top: '50%', left: '50%',
                  transform: 'translate(-50%, -50%)',
                  pointerEvents: 'none', zIndex: 9999,
                }}>
                  <div style={{
                    background: 'rgba(250,250,246,0.95)',
                    backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)',
                    padding: '24px 40px',
                    borderRadius: 12,
                    boxShadow: '0 8px 32px rgba(46,58,92,0.14), 0 1px 4px rgba(46,58,92,0.08)',
                    animation: 'team-fade-in 0.5s ease 0.55s both',
                    textAlign: 'center',
                    whiteSpace: 'nowrap',
                  }}>
                    <p style={{
                      fontFamily: "'Cormorant Garamond', serif",
                      fontStyle: 'italic',
                      fontSize: 'clamp(22px, 4vw, 32px)',
                      color: '#2E3A5C',
                      margin: 0,
                    }}>
                      {gaveUp ? 'Better luck next time! 👀' : '🎉 You know the team!'}
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>
        ) : (
          /* ── Normal grid ─────────────────────────────────────────────── */
          <div
            ref={containerRef}
            className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-x-6 gap-y-8"
          >
            {teamMembers.map((member, i) => {
              const hasBio   = !!bioFor(member.id)
              const expanded = openBio?.id === member.id
              // A11y props shared by every bio-enabled trigger.
              const bioA11y = hasBio ? {
                role: 'button',
                tabIndex: 0,
                'aria-haspopup': 'dialog',
                'aria-expanded': expanded,
                'aria-label': `Read ${member.name}'s bio`,
                onKeyDown: (e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    openBioFor(member, e.currentTarget)
                  }
                },
              } : {}

              return (
                <motion.div
                  key={member.id}
                  ref={el => { idleNodeRefs.current[i] = el }}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-30px' }}
                  transition={{ duration: 0.4, delay: i * 0.07 }}
                  className="text-center"
                >
                  {member.id === 1 ? (
                    /* Tatsuya — game (double-click/-tap). If he ever gets a bio, a
                       single click/tap opens it while double still launches the game. */
                    <div
                      className={`${isDesktop ? 'tatsuya-hint' : 'tatsuya-hint-mobile'}${hasBio ? ' bio-card' : ''}`}
                      {...bioA11y}
                      {...(isDesktop
                        ? {
                            onDoubleClick: () => {
                              if (hasBio) { clearTimeout(bioTimerRef.current); closeBio(false) }
                              activate()
                            },
                            ...(hasBio && {
                              onClick: (e) => {
                                if (isPlaying || e.detail > 1) return
                                const el = e.currentTarget
                                clearTimeout(bioTimerRef.current)
                                bioTimerRef.current = setTimeout(() => openBioFor(member, el), 220)
                              },
                            }),
                          }
                        : {
                            onTouchEnd: hasBio
                              ? (e) => {
                                  const now = Date.now()
                                  if (now - lastTapRef.current < 320) {
                                    clearTimeout(bioTimerRef.current)
                                    closeBio(false)
                                    activate()
                                  } else {
                                    const el = e.currentTarget
                                    clearTimeout(bioTimerRef.current)
                                    bioTimerRef.current = setTimeout(() => openBioFor(member, el), 330)
                                  }
                                  lastTapRef.current = now
                                }
                              : handleTap,
                          })}
                      style={{ userSelect: 'none', touchAction: 'manipulation' }}
                    >
                      <div className="tatsuya-photo w-[72px] h-[72px] rounded-full mx-auto bg-border/30 flex items-center justify-center overflow-hidden">
                        {member.image ? (
                          <img src={thumbUrl(member.image)} alt={member.name}
                            loading="lazy" className="w-full h-full object-cover" draggable={false} />
                        ) : (
                          <span className="font-display text-xl text-navy/30">{member.initials}</span>
                        )}
                      </div>
                      <h3 className="mt-2.5 font-display text-[19px] font-semibold text-navy leading-tight">{member.name}</h3>
                      {member.role && (
                        <p className="mt-0.5 font-mono text-[11px] uppercase tracking-[0.15em] text-sage-ink">{member.role}</p>
                      )}
                    </div>
                  ) : hasBio ? (
                    <div
                      className="bio-card"
                      {...bioA11y}
                      onClick={(e) => openBioFor(member, e.currentTarget)}
                      style={{ userSelect: 'none' }}
                    >
                      <MemberCard member={member} hasBio />
                    </div>
                  ) : (
                    <MemberCard member={member} />
                  )}
                </motion.div>
              )
            })}
          </div>
        )}

        {/* Origins map — hidden while game is active */}
        <div style={isPlaying ? { display: 'none' } : undefined}>
          <OriginsMap />
        </div>

        {/* Join Us card — hidden while game is active */}
        <motion.div
          id="join"
          style={isPlaying ? { display: 'none' } : undefined}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="mt-14 max-w-2xl mx-auto scroll-mt-24 bg-bg rounded-xl border border-border border-l-4 border-l-sage p-6 md:p-8"
        >
          <h3 className="font-display text-[28px] font-semibold text-navy mb-3">
            Join Us!
          </h3>
          {recruiting.active && (
            <div className="mb-6 rounded-lg border border-coral/30 bg-coral/5 p-4 md:p-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-coral-ink">
                Open position &middot; {recruiting.reference}
              </p>
              <h4 className="mt-1.5 font-display text-[21px] font-semibold text-navy leading-snug">
                {recruiting.title}, {recruiting.group}
              </h4>
              <p className="mt-2 text-[16px] text-text/65 leading-relaxed">{recruiting.summary}</p>
              <p className="mt-2 font-mono text-[12px] text-text/65">
                {recruiting.salary} &middot; {recruiting.contract} &middot; {recruiting.deadline}
              </p>
              <a
                href={recruiting.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 font-mono text-[13px] uppercase tracking-[0.1em] text-navy underline underline-offset-4 hover:text-coral-ink transition-colors"
              >
                View advert &amp; apply at TSL <span aria-hidden="true">&rarr;</span>
                <span className="sr-only">(opens in new tab)</span>
              </a>
              <p className="mt-3 text-[14px] text-text/65 italic">
                Applications for this position are accepted through the TSL website
                only. Please do not apply by email.
              </p>
            </div>
          )}
          {expressionsOfInterest.active && <ExpressionsOfInterestCard />}
          {(recruiting.active || expressionsOfInterest.active) && (
            <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-sage-ink mb-2">
              Other opportunities
            </p>
          )}
          <p className="text-[17px] text-text/65 leading-relaxed">
            {recruiting.active || expressionsOfInterest.active
              ? 'Interested in joining the lab in another capacity, such as a PhD, predoc, or future postdoc project? Please '
              : 'If you are interested in joining our lab, please '}
            <a
              href="mailto:tatsuya.nobori@tsl.ac.uk"
              className="text-navy underline underline-offset-2 hover:text-coral-ink transition-colors"
            >
              email Tatsuya
            </a>{' '}
            your <span className="text-sage-ink font-medium">CV</span> along with a{' '}
            <span className="text-sage-ink font-medium">cover letter</span> that includes:
          </p>
          <ul className="mt-4 space-y-2 text-[17px] text-text/65 leading-relaxed pl-5">
            <li className="list-disc">Your research experience so far</li>
            <li className="list-disc">(for PD/PhD) your intended research focus</li>
            <li className="list-disc">Why you are interested in joining us at TSL</li>
          </ul>
        </motion.div>

        {/* Alumni — hidden while game is active */}
        {alumni.length > 0 && (
          <motion.div
            style={isPlaying ? { display: 'none' } : undefined}
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-30px' }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-16"
          >
            <h3 className="font-mono text-[13px] uppercase tracking-[0.2em] text-text/65 mb-4">
              Alumni
            </h3>
            <div className="space-y-2">
              {alumni.map((alum, i) => (
                <div key={i} className="flex flex-wrap gap-x-3 gap-y-0.5 text-[16px]">
                  <span className="text-navy font-medium">{alum.name}</span>
                  <span className="text-text/65">{alum.period}</span>
                  {alum.current && (
                    <span className="text-text/65">&rarr; {alum.current}</span>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        )}

      </div>

      {/* Desktop-only hint for the attentive */}
      {!isPlaying && (
        <p className="team-secret-hint">{'psst... try double-clicking someone'}</p>
      )}

      {/* Bio popover — one at a time, dismissed by outside-click / Escape / close */}
      <AnimatePresence>
        {openBio && !isPlaying && bioFor(openBio.id) && (
          <TeamBioPopover
            key={openBio.id}
            member={teamMembers.find(m => m.id === openBio.id)}
            bio={bioFor(openBio.id)}
            reduced={reduced}
            onRequestClose={(reason) => closeBio(reason === 'escape' || reason === 'button')}
          />
        )}
      </AnimatePresence>

      <style>{`
        @keyframes team-fade-in {
          from { opacity: 0; transform: translateY(-4px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes slot-match-in {
          0%   { transform: scale(1.2); }
          100% { transform: scale(1); }
        }
        @keyframes slot-check-in {
          0%   { transform: translateX(calc(-50% + var(--badge-offset, 28px))) scale(0); opacity: 0; }
          100% { transform: translateX(calc(-50% + var(--badge-offset, 28px))) scale(1); opacity: 1; }
        }
        @keyframes confetti-fly {
          0%   { opacity: 1; transform: translate(0, 0) rotate(0deg) scale(1); }
          70%  { opacity: 1; }
          100% { opacity: 0; transform: translate(var(--tx), var(--ty)) rotate(var(--rot)) scale(0.5); }
        }
        /* Secret hint — desktop only */
        .team-secret-hint {
          display: none;
          text-align: center;
          margin-top: 32px;
          font-family: monospace;
          font-size: 10px;
          letter-spacing: 0.08em;
          color: #9E8E7E;
          opacity: 0.30;
          transition: opacity 0.4s ease;
          user-select: none;
        }
        @media (pointer: fine) {
          .team-secret-hint { display: block; }
        }
        .team-secret-hint:hover { opacity: 0.60; }

        /* Tatsuya card — subtle hover hint (desktop) */
        .tatsuya-hint { cursor: default; }
        .tatsuya-hint:hover {
          animation: tatsuya-wiggle 2s ease-in-out infinite;
        }
        .tatsuya-hint:hover .tatsuya-photo {
          box-shadow: 0 0 0 3px rgba(107,143,107,0.22), 0 0 18px rgba(107,143,107,0.14);
          transition: box-shadow 0.4s ease;
        }
        @keyframes tatsuya-wiggle {
          0%, 100% { transform: rotate(0deg); }
          25%  { transform: rotate(-1.5deg); }
          75%  { transform: rotate(1.5deg); }
        }
        /* Tatsuya card — subtle pulse hint (mobile, no hover) */
        .tatsuya-hint-mobile { cursor: default; }
        .tatsuya-hint-mobile .tatsuya-photo {
          animation: tatsuya-pulse 2.8s ease-in-out infinite;
        }
        @keyframes tatsuya-pulse {
          0%, 100% { box-shadow: 0 0 0 0px rgba(107,143,107,0); }
          50%       { box-shadow: 0 0 0 4px rgba(107,143,107,0.3), 0 0 14px rgba(107,143,107,0.18); }
        }
        /* Bio-enabled card — gentle lift + glow, and a "+" read-more badge */
        .bio-card {
          cursor: pointer;
          outline: none;
          border-radius: 14px;
          transition: transform 0.3s ease;
          -webkit-tap-highlight-color: transparent;
        }
        .bio-card:hover { transform: translateY(-3px); }
        .bio-card:focus-visible {
          outline: 2px solid rgba(107,143,107,0.9);
          outline-offset: 4px;
        }
        .bio-card .bio-photo { transition: box-shadow 0.4s ease; }
        .bio-card:hover .bio-photo,
        .bio-card:focus-visible .bio-photo {
          box-shadow: 0 0 0 2px rgba(107,143,107,0.22), 0 0 14px rgba(107,143,107,0.14);
        }
        /* Quiet cue: a small dot that surfaces only on hover / keyboard focus */
        .bio-dot {
          opacity: 0;
          transform: scale(0.5);
          transition: opacity 0.25s ease, transform 0.25s ease;
          pointer-events: none;
        }
        .bio-card:hover .bio-dot,
        .bio-card:focus-visible .bio-dot { opacity: 1; transform: scale(1); }
        /* Touch devices have no hover — keep the dot faintly present as the only cue */
        @media (hover: none) {
          .bio-dot { opacity: 0.45; transform: scale(1); }
        }

        /* Power-up glow on Tatsuya's floating headshot */
        @keyframes hs-powerup {
          0%   { box-shadow: 0 4px 16px rgba(0,0,0,0.18);
                 border-color: rgba(255,255,255,0.7); }
          45%  { box-shadow: 0 0 0 5px rgba(107,143,107,0.55),
                             0 0 32px rgba(107,143,107,0.5),
                             0 4px 16px rgba(0,0,0,0.18);
                 border-color: rgba(107,143,107,0.9); }
          100% { box-shadow: 0 4px 16px rgba(0,0,0,0.18);
                 border-color: rgba(255,255,255,0.7); }
        }
      `}</style>
    </section>
  )
}
