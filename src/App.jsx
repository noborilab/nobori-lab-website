import Navbar from './components/Navbar'
import ScrollProgress from './components/ScrollProgress'
import Hero from './components/Hero'
import CV from './components/CV'
import Mission from './components/Mission'
import LabVideo from './components/LabVideo'
import Projects from './components/Projects'
import News from './components/News'
import Publications from './components/Publications'
import OnlineTalks from './components/OnlineTalks'
import Team from './components/Team'
import Gallery from './components/Gallery'
import SciArt from './components/SciArt'
import Contact from './components/Contact'
import Funders from './components/Funders'
import Footer from './components/Footer'
import EasterEgg from './components/EasterEgg'
import LoadingScreen from './components/LoadingScreen'
import CommandPalette from './components/CommandPalette'
import { MotionConfig } from 'framer-motion'

// The page itself, without the overlays that only make sense in a live browser.
// Also rendered to static HTML at build time (scripts/prerender.mjs).
export function SiteContent() {
  return (
    <>
      {/* First stop for keyboard users: jump past the navigation */}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:rounded-full focus:bg-navy focus:px-4 focus:py-2 focus:font-mono focus:text-[13px] focus:uppercase focus:tracking-[0.1em] focus:text-white"
      >
        Skip to content
      </a>
      <ScrollProgress />
      <Navbar />
      <main id="main">
        <Hero />
        <Mission />
        <LabVideo />
        <Projects />
        <Publications />
        <OnlineTalks />
        <CV />
        <Team />
        <Gallery />
        <SciArt />
        <News />
        <Contact />
        <Funders />
      </main>
      <Footer />
    </>
  )
}

export default function App() {
  return (
    // reducedMotion="user": for visitors who ask for less motion, framer-motion
    // keeps fades but drops every slide, scale and layout animation.
    <MotionConfig reducedMotion="user">
      <LoadingScreen />
      <EasterEgg />
      <CommandPalette />
      <SiteContent />
    </MotionConfig>
  )
}
