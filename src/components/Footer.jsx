export default function Footer() {
  return (
    <footer className="bg-navy text-white/60 py-12 px-6">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <p className="font-logo text-xl font-light uppercase tracking-[0.2em] text-white">
            Nobori Lab
          </p>
          <p className="font-mono text-sm mt-1">
            The Sainsbury Laboratory
          </p>
        </div>

        <nav aria-label="Footer" className="flex gap-6 flex-wrap justify-center">
          {[
            ['Projects', '#projects'],
            ['Tools & data', '#resources'],
            ['Publications', '#publications'],
            ['Team', '#team'],
            ['Contact', '#contact'],
          ].map(([label, href]) => (
            <a
              key={href}
              href={href}
              className="font-mono text-sm uppercase tracking-widest hover:text-white transition-colors"
            >
              {label}
            </a>
          ))}
        </nav>

        <p className="font-mono text-sm">
          &copy; {new Date().getFullYear()} Nobori Lab
        </p>
      </div>
    </footer>
  )
}
