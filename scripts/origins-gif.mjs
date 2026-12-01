// Renders the "Where we come from" animation — the team origins map with the
// current members' photos — as a looping GIF and an MP4 for social media,
// plus a lighter animated WebP that the Sci-Art card shows as its preview.
//
// It uses the same data as the site: src/data/origins.js (countries),
// src/data/team.js (members; photos come from their thumbs) and
// src/data/world-110m.json (base map). Re-run it whenever either data file
// changes and commit the outputs:
//   public/images/sci-art/where-we-come-from.gif          2400x1350, 20 fps, 11 s loop
//   public/images/sci-art/where-we-come-from.mp4          2400x1350, 30 fps
//   public/images/sci-art-previews/where-we-come-from.webp  720 wide, 15 fps
//   public/images/sci-art-previews/where-we-come-from-still.webp  one frame, shown
//                                                          instead under reduced motion
//
// The stage is scripts/origins-gif.html, rendered one frame at a time by
// headless Google Chrome over the DevTools protocol (no npm dependencies).
// Needs Chrome.app, ffmpeg (brew install ffmpeg) and img2webp (brew install webp).
//
// Usage: npm run origins-gif            render and write the three files
//        npm run origins-gif -- --preview   render four stills to a temp folder
//                                           (opened in Finder) and write nothing

import { execFileSync, spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const ROOT = path.join(import.meta.dirname, '..')
const OUT_DIR = path.join(ROOT, 'public/images/sci-art')
const PREVIEW_DIR = path.join(ROOT, 'public/images/sci-art-previews')
const NAME = 'where-we-come-from'
const CHROME = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const FPS = 30
const DPR = 2 // stage is 1200x675 CSS px → 2400x1350
const PREVIEW = process.argv.includes('--preview')
const STILLS = [0, 2.6, 4.2, 6.5] // seconds: map, arcs landed, photos arriving, comets
const STILL_AT = 6.5 // the frame kept as the card's still: every arc and photo in place

for (const [tool, hint] of [[CHROME, 'install Google Chrome or set CHROME_PATH'], ['ffmpeg', 'brew install ffmpeg'], ['img2webp', 'brew install webp'], ['cwebp', 'brew install webp']]) {
  const ok = tool === CHROME ? fs.existsSync(tool) : (() => { try { execFileSync('which', [tool], { stdio: 'ignore' }); return true } catch { return false } })()
  if (!ok) { console.error(`${path.basename(tool)} not found: ${hint}`); process.exit(1) }
}

// ── Data: same sources as the site ───────────────────────────────────────────
const { currentCountries, alumniCountries } = await import(pathToFileURL(path.join(ROOT, 'src/data/origins.js')))
const { teamMembers } = await import(pathToFileURL(path.join(ROOT, 'src/data/team.js')))
const world = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/world-110m.json'), 'utf8'))

// Thumb when it exists (same crop the site shows), else the original.
const team = teamMembers.map((m) => {
  const thumb = path.join(ROOT, 'src/assets/thumbs', m.image.replace(/^\/images\//, '') + '.webp')
  const original = path.join(ROOT, 'public', m.image)
  return { name: m.name, src: pathToFileURL(fs.existsSync(thumb) ? thumb : original).href }
})

const work = fs.mkdtempSync(path.join(os.tmpdir(), 'origins-gif-'))
const framesDir = path.join(work, PREVIEW ? 'preview' : 'frames')
fs.mkdirSync(framesDir)
fs.writeFileSync(path.join(work, 'data.js'),
  `window.WORLD=${JSON.stringify(world)};window.CURRENT=${JSON.stringify(currentCountries)};` +
  `window.ALUMNI=${JSON.stringify(alumniCountries)};window.TEAM=${JSON.stringify(team)};`)
fs.writeFileSync(path.join(work, 'index.html'),
  fs.readFileSync(path.join(import.meta.dirname, 'origins-gif.html'), 'utf8').replaceAll('__ROOT__', pathToFileURL(ROOT).href))

// ── Headless Chrome over the DevTools protocol ───────────────────────────────
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const profile = path.join(work, 'profile')
const chrome = spawn(CHROME, [
  '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`,
  '--hide-scrollbars', '--no-first-run', 'about:blank',
], { stdio: 'ignore' })

let port
for (let i = 0; i < 100 && !port; i++) {
  try { port = +fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0] } catch { await sleep(100) }
}
if (!port) { chrome.kill(); throw new Error('Chrome did not start') }
const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()
const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl)
await new Promise((r) => (ws.onopen = r))
let id = 0
const pending = new Map()
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id) } }
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })) })
const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.result?.value

try {
  await send('Page.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 675, deviceScaleFactor: DPR, mobile: false })
  await send('Page.navigate', { url: pathToFileURL(path.join(work, 'index.html')).href })
  for (let i = 0; i < 100 && !(await evaluate('window.READY === true')); i++) await sleep(100)
  if (!(await evaluate('window.READY === true'))) throw new Error('stage did not load')
  // Fonts and every photo must be in before the first frame.
  await evaluate(`document.fonts.ready.then(() => Promise.all([...document.images].map((i) => i.decode()))).then(() => true)`)
  await sleep(300)

  const loop = await evaluate('window.LOOP')
  const times = PREVIEW ? STILLS : Array.from({ length: Math.round(loop * FPS) }, (_, i) => i / FPS)
  for (let i = 0; i < times.length; i++) {
    await evaluate(`window.render(${times[i]})`)
    const shot = await send('Page.captureScreenshot', { format: 'png' })
    fs.writeFileSync(path.join(framesDir, `f${String(i).padStart(4, '0')}.png`), Buffer.from(shot.result.data, 'base64'))
    if (!PREVIEW && i % FPS === 0) process.stdout.write(`\rrendered ${i}/${times.length} frames`)
  }
  if (!PREVIEW) console.log(`\rrendered ${times.length} frames (${loop} s loop)`)
} finally {
  ws.close()
  chrome.kill()
}

if (PREVIEW) {
  console.log(`stills in ${framesDir}`)
  execFileSync('open', [framesDir])
  process.exit(0)
}

// ── Encode ───────────────────────────────────────────────────────────────────
const ffmpeg = (args) => execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', path.join(framesDir, 'f%04d.png'), ...args], { stdio: 'inherit' })
fs.mkdirSync(OUT_DIR, { recursive: true })
fs.mkdirSync(PREVIEW_DIR, { recursive: true })

const mp4 = path.join(OUT_DIR, `${NAME}.mp4`)
ffmpeg(['-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '14', '-movflags', '+faststart', mp4])

// GIF: one palette for the whole clip; ordered dither keeps the flat map clean.
const gif = path.join(OUT_DIR, `${NAME}.gif`)
ffmpeg(['-vf', 'fps=20,split[a][b];[a]palettegen=max_colors=256:stats_mode=full[p];[b][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle', '-loop', '0', gif])

// Card preview: small animated WebP, same recipe as the animated logo.
const webpFrames = path.join(work, 'webp')
fs.mkdirSync(webpFrames)
ffmpeg(['-vf', 'fps=15,scale=720:-1:flags=lanczos', path.join(webpFrames, 'p%04d.png')])
const webp = path.join(PREVIEW_DIR, `${NAME}.webp`)
const pngs = fs.readdirSync(webpFrames).sort().map((f) => path.join(webpFrames, f))
execFileSync('img2webp', ['-loop', '0', '-lossy', '-q', '70', '-m', '6', '-d', String(Math.round(1000 / 15)), ...pngs, '-o', webp], { stdio: 'inherit' })

// Still for visitors who prefer reduced motion: one frame, same width as the preview.
const still = path.join(PREVIEW_DIR, `${NAME}-still.webp`)
const stillPng = path.join(work, 'still.png')
execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(STILL_AT), '-i', mp4, '-frames:v', '1', '-vf', 'scale=720:-1:flags=lanczos', stillPng], { stdio: 'inherit' })
execFileSync('cwebp', ['-quiet', '-q', '80', stillPng, '-o', still], { stdio: 'inherit' })

fs.rmSync(work, { recursive: true, force: true })
for (const f of [gif, mp4, webp, still]) console.log(`${path.relative(ROOT, f)}  ${(fs.statSync(f).size / 1024 / 1024).toFixed(1)} MB`)
