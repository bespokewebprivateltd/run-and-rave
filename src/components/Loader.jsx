import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import './Loader.css'

const RUNNERS = 7

// A single mid-stride running pose: [leg, leg, arm, arm] polylines.
const POSE = ['19,27 26,33 27,43', '19,27 13,33 6,34', '23,14 28,19 31,13', '23,14 16,20 11,24']

function Runner() {
  return (
    <div className="ld-runner">
      <svg viewBox="0 0 40 48">
        <circle className="ld-head" cx="25" cy="7" r="4.4" />
        <line className="ld-fig" x1="23" y1="14" x2="19" y2="27" />
        {POSE.map((pts, i) => <polyline key={i} className="ld-fig" points={pts} />)}
      </svg>
      <i className="ld-pool" />
    </div>
  )
}

// Line-art twin-bell alarm clock, hands at 7:00.
function Clock() {
  return (
    <svg className="ld-clock-svg" viewBox="0 0 250 270">
      <defs>
        <filter id="ld-glow">
          <feGaussianBlur stdDeviation="2.2" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      <g className="ld-arcs-wrap">
        <g className="ld-arcs">
          <path d="M22 52 Q12 74 22 96" />
          <path d="M8 42 Q-6 74 8 106" opacity=".45" />
          <path d="M228 52 Q238 74 228 96" />
          <path d="M242 42 Q256 74 242 106" opacity=".45" />
        </g>
      </g>

      <g className="ld-clock-body">
        <g className="ld-clock-lines" filter="url(#ld-glow)">
          <g className="ld-bells">
            <path d="M86 52 Q125 18 164 52" />
            <g transform="rotate(-32 68 72)"><path d="M36 80 A32 32 0 0 1 100 80 Z" /></g>
            <g transform="rotate(32 182 72)"><path d="M150 80 A32 32 0 0 1 214 80 Z" /></g>
            <line x1="125" y1="66" x2="125" y2="48" />
            <circle cx="125" cy="45" r="4" />
          </g>
          <path d="M74 226 L62 250" />
          <path d="M176 226 L188 250" />
          <circle className="ld-clock-face" cx="125" cy="152" r="88" />
          <circle cx="125" cy="152" r="76" strokeWidth="1" opacity=".55" />
        </g>
        <circle cx="125" cy="152" r="75" fill="rgba(255,255,255,.12)" />
        <g className="ld-clock-hands">
          <line x1="125" y1="84" x2="125" y2="94" strokeWidth="2.2" />
          <line x1="193" y1="152" x2="183" y2="152" strokeWidth="2.2" />
          <line x1="125" y1="220" x2="125" y2="210" strokeWidth="2.2" />
          <line x1="57" y1="152" x2="67" y2="152" strokeWidth="2.2" />
          <line x1="125" y1="152" x2="125" y2="114" strokeWidth="3.2" transform="rotate(210 125 152)" />
          <line x1="125" y1="152" x2="125" y2="96" strokeWidth="2" />
        </g>
        <circle className="ld-clock-pin" cx="125" cy="152" r="6" fill="#f8bc92" />
        <text x="125" y="200" className="ld-clock-label">7:00 AM</text>
      </g>
    </svg>
  )
}

const SPRAY = 16 // beads thrown out in arcs by the splash

// Small seeded random so the splash looks the same on every visit.
function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Crown splash geometry, in screen px around the tub rim at (0,0).
// A thin wall of water flares out of the rim; its open top breaks into fingers.
const CROWN = (() => {
  const rnd = seeded(3)
  const R = (a, b) => a + (b - a) * rnd()
  const BR = 72, BRY = 15, TR = 124, TRY = 28, TY = -92, N = 8
  const f = (n) => n.toFixed(1)
  const edge = (front) => {
    const pts = []
    for (let i = 0; i <= N; i++) {
      const th = front ? Math.PI - (i * Math.PI) / N : Math.PI + (i * Math.PI) / N
      pts.push([TR * Math.cos(th), TY + TRY * Math.sin(th)])
    }
    const lengths = Array.from({ length: N }, () => R(26, 74))
    let d = `M${f(pts[0][0])} ${f(pts[0][1])} `
    const tips = []
    for (let i = 0; i < N; i++) {
      const [x0, y0] = pts[i]
      const [x1, y1] = pts[i + 1]
      const mx = (x0 + x1) / 2 + R(-6, 6)
      const my = (y0 + y1) / 2
      const L = lengths[i] * (front ? 1 : 0.7)
      const tx = mx * 1.12
      const ty = my - L
      const w = 6
      tips.push([tx, ty, L])
      d += `C${f(x0 + (mx - x0) * 0.7)} ${f(y0 - L * 0.08)} ${f(tx - w * 1.6)} ${f(ty + L * 0.45)} ${f(tx - w * 0.55)} ${f(ty + w * 0.6)} `
      d += `A${f(w * 0.6)} ${f(w * 0.6)} 0 0 1 ${f(tx + w * 0.55)} ${f(ty + w * 0.6)} `
      d += `C${f(tx + w * 1.6)} ${f(ty + L * 0.45)} ${f(x1 - (x1 - mx) * 0.7)} ${f(y1 - L * 0.08)} ${f(x1)} ${f(y1)} `
    }
    return { d, tips }
  }
  const front = edge(true)
  const back = edge(false)
  const wallL = `M${-BR} 0 C${-BR - 6} ${f(TY * 0.35)} ${f(-TR * 0.9)} ${f(TY * 0.7)} ${-TR} ${TY}`
  const wallR = `M${BR} 0 C${BR + 6} ${f(TY * 0.35)} ${f(TR * 0.9)} ${f(TY * 0.7)} ${TR} ${TY}`
  const frontRest = front.d.slice(front.d.indexOf(' ', front.d.indexOf(' ') + 1) + 1)
  const backRest = back.d.slice(back.d.indexOf(' ', back.d.indexOf(' ') + 1) + 1)
  const wall = `${wallL} ${frontRest} C${f(TR * 0.9)} ${f(TY * 0.7)} ${BR + 6} ${f(TY * 0.35)} ${BR} 0 A${BR} ${BRY} 0 0 1 ${-BR} 0 Z`
  const inside = `M${-TR} ${TY} ${backRest} A${TR} ${TRY} 0 0 1 ${-TR} ${TY} Z` // inner back of the crown
  const flows = [-0.55, -0.2, 0.2, 0.55].map((k) => {
    const x0 = BR * k, x1 = TR * k * 1.02, root = Math.sqrt(1 - k * k)
    return `M${f(x0)} ${f(BRY * 0.9 * root)} C${f(x0 * 1.05)} ${f(TY * 0.4)} ${f(x1 * 0.95)} ${f(TY * 0.75)} ${f(x1)} ${f(TY + TRY * 0.9 * root + 6)}`
  })
  const beads = front.tips.filter(([, , L]) => L >= 30).map(([tx, ty]) => {
    const r = R(3.5, 6.5)
    return [tx * 1.08, ty - r * 3, r]
  })
  return { wallL, wallR, front: front.d, back: back.d, wall, inside, flows, beads }
})()

// The blue water that washes down the screen. The sheet and its drips are ONE shape
// with one outline: the edge flows down one side of each drip, round its bead, and back up.
const WASH = (() => {
  const rnd = seeded(2)
  const R = (a, b) => a + (b - a) * rnd()
  const f = (n) => n.toFixed(1)
  const p1 = R(0, 6), p2 = R(0, 6)
  const Y = (x) => 40 + 12 * Math.sin(x / 62 + p1) + 6 * Math.sin(x / 27 + p2)
  const drips = []
  for (let k = 0; k < 9; k++) {
    const w = R(6, 10), x = R(30, 360), L = R(40, 120)
    if (drips.every(([dx, dw]) => Math.abs(x - dx) > dw * 3.6 + w * 3.6)) drips.push([x, w, L])
  }
  drips.sort((a, b) => a[0] - b[0])
  let edge = `M0 ${f(Y(0))} `
  let x = 0
  for (const [dx, w, L] of drips) {
    const xl = dx - w * 2.4, xr = dx + w * 2.4
    while (x + 8 < xl) { x += 8; edge += `L${f(x)} ${f(Y(x))} ` }
    const yl = Y(xl), yr = Y(xr), e = Math.max(yl, yr) + L
    edge += `L${f(xl)} ${f(yl)} C${f(dx - w * 1.1)} ${f(yl + 2)} ${f(dx - w * 0.75)} ${f(yl + L * 0.35)} ${f(dx - w * 0.7)} ${f(e - w * 1.6)} `
    edge += `C${f(dx - w * 0.7)} ${f(e - w * 0.4)} ${f(dx - w * 1.25)} ${f(e + w * 0.2)} ${f(dx - w * 0.9)} ${f(e + w * 0.75)} `
    edge += `A${f(w * 1.25)} ${f(w * 1.25)} 0 0 0 ${f(dx + w * 0.9)} ${f(e + w * 0.75)} `
    edge += `C${f(dx + w * 1.25)} ${f(e + w * 0.2)} ${f(dx + w * 0.7)} ${f(e - w * 0.4)} ${f(dx + w * 0.7)} ${f(e - w * 1.6)} `
    edge += `C${f(dx + w * 0.75)} ${f(yr + L * 0.35)} ${f(dx + w * 1.1)} ${f(yr + 2)} ${f(xr)} ${f(yr)} `
    x = xr
  }
  while (x < 390) { x = Math.min(390, x + 8); edge += `L${f(x)} ${f(Y(x))} ` }
  return { edge, body: `M0 0 L${edge.slice(1)}L390 0 Z` }
})()

// Ticket outline (≈2.7 : 1): small scallops along the long edges, a round notch
// top and bottom where the stub tears off. Used as a clip-path so the edges are real cut-outs.
const TW = 330, TH = 122, TEAR = 250
const TICKET_PATH = (() => {
  const r = 3.6, step = 10.5
  const n = Math.floor(TW / step)
  const off = (TW - n * step) / 2
  const f = (v) => v.toFixed(2)
  let d = 'M0 0 '
  for (let i = 0; i < n; i++) {
    const cx = off + i * step + step / 2
    if (Math.abs(cx - TEAR) < 14) continue
    d += `L${f(cx - r)} 0 A${r} ${r} 0 0 0 ${f(cx + r)} 0 `
    if (cx < TEAR && cx + step > TEAR - 14 && cx + step < TEAR + 14) d += `L${TEAR - 9} 0 A9 9 0 0 0 ${TEAR + 9} 0 `
  }
  d += `L${TW} 0 L${TW} ${TH} `
  for (let i = n - 1; i >= 0; i--) {
    const cx = off + i * step + step / 2
    if (Math.abs(cx - TEAR) < 14) continue
    d += `L${f(cx + r)} ${TH} A${r} ${r} 0 0 0 ${f(cx - r)} ${TH} `
    if (cx > TEAR && cx - step > TEAR - 14 && cx - step < TEAR + 14) d += `L${TEAR + 9} ${TH} A9 9 0 0 0 ${TEAR - 9} ${TH} `
  }
  return d + `L0 ${TH} Z`
})()

// brand logos in public/assets/brands, all drawn in the same brown. h = height on a phone (balances wide vs tall logos)
const BRANDS = [
  { name: 'A29 Wellbeing', src: '/assets/brands/a29-wellbeing.png', h: 54 },
  { name: 'Kaivo', src: '/assets/brands/kaivo.png', h: 22 },
  { name: 'The Fitletic Kitchen', src: '/assets/brands/tfk.png', h: 40 },
  { name: 'Less Care', src: '/assets/brands/lesscare.png', h: 17 },
  { name: 'Bloodpp', src: '/assets/brands/bloodpp.png', h: 24 },
  { name: 'Açaí by the Bay', src: '/assets/brands/acai-by-the-bay.png', h: 48 },
  { name: 'Purvi Gandhi · Soulful Serenity', src: '/assets/brands/purvi-gandhi.png', h: 56 },
  { name: 'KYN', src: '/assets/brands/kyn.png', h: 26 },
  // add the rest here as they come onboard; the strip starts sliding once there are 4 or more
]
const BRANDS_SLIDE = BRANDS.length >= 4

function Ticket() {
  return (
    <div className="ld-ticket">
      <div className="ld-ticket-paper" style={{ clipPath: `path('${TICKET_PATH}')` }}>
        <i className="ld-ticket-grain" />
        <div className="ld-ticket-logo">
          <img className="ld-tl-mark" src="/assets/sunday-club-logo.png" alt="The Sunday Club" draggable="false" />
          <i className="ld-tl-rule" />
          <div className="ld-tl-venue">
            <img src="/assets/bar-bank-logo.png" alt="Bar Bank" draggable="false" />
            <span>AT BAR BANK<br />ADMIT ONE</span>
          </div>
        </div>
        <div className="ld-ticket-image">{/* your image goes here */}</div>
        <i className="ld-ticket-perf" />
        <div className="ld-ticket-stub">
          <i className="ld-ticket-bars" />
          <span className="ld-ticket-num">SC · 0723 1607</span>
        </div>
      </div>
    </div>
  )
}

const MAPS_URL = 'https://www.google.com/maps/search/?api=1&query=Bar+Bank+Juhu+Mumbai'

const BIBS = [
  { color: '#5d94cb', title: 'THE DATE', icon: 'date', info: '27 DEC, SUNDAY', size: 44, line: 'TIME : 7 AM', rot: -2.5 },
  { color: '#ee8b5a', title: 'THE VENUE', icon: 'venue', info: 'BAR BANK JUHU', size: 44, link: 'OPEN IN GOOGLE MAPS ↗', rot: 2 },
  { color: '#8f7fcf', title: 'THE DRESS CODE', icon: 'wear', info: 'ATHLEISURE', size: 54, line: 'COMFY · SPORTY · STYLISH', lineSize: 15, rot: -1.5 },
]

function BibIcon({ type }) {
  if (type === 'date') return (
    <svg className="ld-bib-icon" viewBox="0 0 52 60">
      <rect x="6" y="12" width="40" height="40" rx="5" /><path d="M6 24 H46 M16 6 V16 M36 6 V16" />
      <circle cx="26" cy="38" r="7" /><path d="M26 34 V38 L29 40" />
    </svg>
  )
  if (type === 'venue') return (
    <svg className="ld-bib-icon" viewBox="0 0 52 60">
      <path d="M26 54 C26 54 8 36 8 23 A18 18 0 0 1 44 23 C44 36 26 54 26 54 Z" /><circle cx="26" cy="23" r="7" />
    </svg>
  )
  return (
    <svg className="ld-bib-icon" viewBox="0 0 52 60">
      <path d="M4 42 L6 30 C14 30 18 26 20 20 L28 22 C30 28 36 32 46 34 C49 35 50 38 49 42 Z" />
      <path d="M4 42 H49 V46 H4 Z M24 26 L28 24 M26 30 L31 27" />
    </svg>
  )
}

// Safety pin. Its shaft passes through (0,0), which sits on the bib's hole.
function Pin({ side }) {
  return (
    <span className={`ld-pin ld-pin-${side}`}>
      <span className="ld-pin-inner">
        <svg width="40" height="22" viewBox="-6 -12 40 22">
          <path d="M-2 2 L24 -1" className="ld-pin-wire" />
          <path d="M-2 2 C-6 2.5 -6 -6 -2 -6.5 L24 -8" className="ld-pin-wire" />
          <path d="M-2 -6.5 L24 -8" className="ld-pin-shine" />
          <rect x="21" y="-10.5" width="9" height="11" rx="2.4" className="ld-pin-head" />
        </svg>
      </span>
    </span>
  )
}

function Bib({ b }) {
  return (
    <div className="ld-bib" style={{ '--rot': `${b.rot}deg`, '--c': b.color }}>
      <div className="ld-bib-sway">
        <div className="ld-bib-card">
          <div className="ld-bib-top">{b.title}</div>
          <div className="ld-bib-mid">
            <BibIcon type={b.icon} />
            <span className="ld-bib-info" style={{ fontSize: b.size }}>{b.info}</span>
          </div>
          <div className="ld-bib-bot">
            {b.link
              ? <a href={MAPS_URL} target="_blank" rel="noreferrer">{b.link}</a>
              : <b style={{ fontSize: b.lineSize }}>{b.line}</b>}
          </div>
          <i className="ld-bib-hole" style={{ left: 8, top: 8 }} />
          <i className="ld-bib-hole" style={{ right: 8, top: 8 }} />
          <i className="ld-bib-hole" style={{ left: 8, bottom: 8 }} />
          <i className="ld-bib-hole" style={{ right: 8, bottom: 8 }} />
        </div>
        <Pin side="left" />
        <Pin side="right" />
      </div>
    </div>
  )
}

// ---------- RSVP · a yoga mat that unrolls on tap ----------
const IG_TAGS = ['thebarbank', 'sortmyscene', 'thesundayclub.ai'] // Instagram handles shown on the mat (each links to its profile)
const RSVP_URL = 'https://sortmyscene.com/e/CQ9H5CEV'
const MAT = { c: '#8f7fcf', d: '#6a5bab', l: '#b2a6e4', w: 340, top: 30, bottom: 230 }
const MAT_WIDE_MQ = '(min-width: 900px)' // laptop: a longer, thinner mat
const isWide = () => typeof window !== 'undefined' && window.matchMedia(MAT_WIDE_MQ).matches
const MAT_R = 44 // radius of the full roll

// The roll, seen from slightly above: spiral end on top, bottom edge curving towards us.
function rollMarkup(cx, r, turn = 0) {
  const { c, d, top: T, bottom: B } = MAT
  const ry = r * 0.34
  const f = (n) => n.toFixed(1)
  let s = `<path d="M${f(cx - r)} ${T} L${f(cx - r)} ${B} A${f(r)} ${f(ry)} 0 0 0 ${f(cx + r)} ${B} L${f(cx + r)} ${T} Z" fill="url(#ld-mat-cyl)"/>`
  for (let k = 0; k < 7; k++) {
    const t = 1 - k / 7
    const ex = cx - (1 - t) * r * 0.12
    s += `<ellipse cx="${f(ex)}" cy="${T}" rx="${f(r * t)}" ry="${f(ry * t)}" fill="${k % 2 ? d : c}" stroke="#3e3270" stroke-opacity=".35" stroke-width=".8"/>`
  }
  s += `<ellipse cx="${f(cx - r * 0.11)}" cy="${T}" rx="${f(Math.max(1.2, r * 0.12))}" ry="${f(Math.max(0.6, ry * 0.12))}" fill="#2d2450"/>`
  s += `<path d="M${f(cx - r * 0.8)} ${f(T - ry * 0.35)} A${f(r * 0.9)} ${f(ry * 0.9)} 0 0 1 ${f(cx + r * 0.5)} ${f(T - ry * 0.75)}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.2"/>`
  // the loose outer edge of the mat: travels round the roll as it turns, so you can see it rolling
  const sx = cx + r * Math.sin(turn)
  if (Math.cos(turn) > 0.05) {
    s += `<line x1="${f(sx)}" y1="${T + 1}" x2="${f(sx)}" y2="${f(B + ry * Math.cos(Math.asin(Math.max(-1, Math.min(1, Math.sin(turn))))) - 1)}" stroke="#3e3270" stroke-opacity="${(0.35 * Math.cos(turn)).toFixed(2)}" stroke-width="1.4"/>`
  }
  const ex = cx + r * 0.95 * Math.sin(turn), ey = T - ry * 0.95 * Math.cos(turn)
  s += `<line x1="${f(cx)}" y1="${T}" x2="${f(ex)}" y2="${f(ey)}" stroke="#3e3270" stroke-opacity=".35" stroke-width="1"/>`
  return s
}

// Woven strap with a buckle, wrapped around the full roll.
function strapMarkup(cx, r) {
  const { top: T, bottom: B } = MAT
  const ry = r * 0.34, h = 24, y = T + (B - T) * 0.46, rr = r + 1.8
  const top = `M${cx - rr} ${y} A${rr} ${ry} 0 0 0 ${cx + rr} ${y}`
  return `<path d="${top} L${cx + rr} ${y + h} A${rr} ${ry} 0 0 1 ${cx - rr} ${y + h} Z" fill="url(#ld-mat-strap)"/>` +
    `<path d="${top}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width=".8"/>` +
    `<path d="M${cx - rr + 2} ${y + 4} A${rr - 2} ${ry} 0 0 0 ${cx + rr - 2} ${y + 4}" fill="none" stroke="#9c8a66" stroke-dasharray="2 2" stroke-width=".8"/>` +
    `<path d="M${cx - rr + 2} ${y + h - 4} A${rr - 2} ${ry} 0 0 0 ${cx + rr - 2} ${y + h - 4}" fill="none" stroke="#9c8a66" stroke-dasharray="2 2" stroke-width=".8"/>` +
    `<rect x="${cx - 14}" y="${(y + ry - 3).toFixed(1)}" width="28" height="${h + 6}" rx="3.5" fill="none" stroke="#b9a274" stroke-width="2.8"/>` +
    `<rect x="${cx - 14}" y="${(y + ry - 3).toFixed(1)}" width="28" height="${h + 6}" rx="3.5" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width=".8"/>` +
    `<line x1="${cx}" y1="${(y + ry - 3).toFixed(1)}" x2="${cx}" y2="${(y + ry + h + 3).toFixed(1)}" stroke="#a08a5e" stroke-width="2.4"/>`
}

// The flat mat (both ends rounded) + its front thickness. Revealed by a clip that follows the roll.
const MAT_FLAT = { body: '' }
// switch the mat between its phone and laptop shape (also when the screen is resized)
function setMatShape(wide) {
  MAT.w = wide ? 700 : 340
  MAT.bottom = wide ? 225 : 275
  const { w: W, top: T, bottom: B } = MAT, r = 8
  MAT_FLAT.body = `M${r} ${T} L${W - r} ${T} Q${W} ${T} ${W} ${T + r} L${W} ${B - r} Q${W} ${B} ${W - r} ${B} L${r} ${B} Q0 ${B} 0 ${B - r} L0 ${T + r} Q0 ${T} ${r} ${T} Z`
}
setMatShape(isWide())

// ---- christmas edition: santa hat on the sun, garlands, snowfall (set XMAS = false to switch it all off) ----
const XMAS = true

function SantaHat() {
  // classic santa hat; the fur band sits on the top of whatever round thing it's inside (the sun, the snooze knob)
  const bumps = (cx, cy, rx, ry, n, r, fill) => Array.from({ length: n + 1 }, (_, i) => {
    const a = Math.PI + (Math.PI * i) / n
    return <circle key={i} cx={(cx + Math.cos(a) * rx).toFixed(1)} cy={(cy + Math.sin(a) * ry).toFixed(1)} r={r} fill={fill} />
  })
  return (
    <svg className="ld-hat" viewBox="0 0 200 190" aria-hidden="true">
      <defs>
        <linearGradient id="ldHatRed" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#e8564c" /><stop offset=".55" stopColor="#cc3239" /><stop offset="1" stopColor="#931f28" /></linearGradient>
        <linearGradient id="ldHatFur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fffaf0" /><stop offset="1" stopColor="#f1e4cc" /></linearGradient>
      </defs>
      <path d="M30 146 C 34 98, 60 44, 106 30 C 144 20, 178 40, 192 76 C 202 104, 204 140, 200 166 C 192 140, 180 118, 166 106 C 158 100, 150 104, 152 114 C 158 126, 162 136, 166 146 Z" fill="url(#ldHatRed)" />
      <path d="M152 114 C 150 104, 158 100, 166 106 C 180 118, 192 140, 200 166 C 188 144, 170 124, 152 114 Z" fill="#931f28" />
      <path d="M60 112 C 68 80, 88 56, 116 46" stroke="#fff" strokeOpacity=".24" strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d="M110 130 C 114 108, 124 92, 144 82" stroke="#931f28" strokeOpacity=".35" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M22 146 Q100 122 178 146 L178 160 Q100 138 22 160 Z" fill="url(#ldHatFur)" />
      {bumps(100, 151, 79, 15, 14, 11, '#eadcc2')}
      {bumps(100, 148, 78, 14, 14, 10.5, 'url(#ldHatFur)')}
      <g transform="translate(200 170)">
        <circle r="14" fill="#eadcc2" />
        {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={(Math.cos(i * 1.047) * 7).toFixed(1)} cy={(Math.sin(i * 1.047) * 7 - 1).toFixed(1)} r="7.5" fill="url(#ldHatFur)" />)}
      </g>
    </svg>
  )
}

// one swag of pine garland (210 wide), drawn once and repeated across the width
const GARLAND_SWAG = (() => {
  let seed = 7
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const greens = ['#2f6b45', '#3d8456', '#24573a', '#4f9a66']
  const pt = (t) => [210 * t, 6 + 34 * 4 * t * (1 - t)]
  const needles = [], lights = []
  for (let k = 0; k <= 60; k++) {
    const [x, y] = pt(k / 60)
    for (let j = 0; j < 7; j++) {
      const a = rnd() * Math.PI * 2, l = 7 + rnd() * 7
      needles.push({ x1: x, y1: y, x2: x + Math.cos(a) * l, y2: y + Math.sin(a) * l * 0.8, c: greens[Math.floor(rnd() * 4)] })
    }
  }
  for (let k = 1; k < 8; k++) {
    const [x, y] = pt(k / 8)
    lights.push(k % 4 === 2 ? { x, y, bauble: k === 2 ? '#d33a35' : '#e8b54a' } : { x: x + 3, y: y + 4 })
  }
  return { needles, lights }
})()

function Garland({ className = '' }) {
  const [n, setN] = useState(() => Math.max(2, Math.round(window.innerWidth / 210)))
  useEffect(() => {
    const fit = () => setN(Math.max(2, Math.round(window.innerWidth / 210)))
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])
  return (
    <div className={`ld-garland ${className}`} aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <svg key={i} viewBox="0 0 210 80" preserveAspectRatio="none" style={{ width: `${100 / n}%` }}>
          {GARLAND_SWAG.needles.map((d, k) => <line key={k} x1={d.x1.toFixed(1)} y1={d.y1.toFixed(1)} x2={d.x2.toFixed(1)} y2={d.y2.toFixed(1)} stroke={d.c} strokeWidth="1.6" strokeLinecap="round" />)}
          {GARLAND_SWAG.lights.map((d, k) => d.bauble ? (
            <g key={k}>
              <line x1={d.x} y1={d.y} x2={d.x} y2={d.y + 14} stroke="#7a5a2a" strokeWidth="1" />
              <rect x={d.x - 3} y={d.y + 12} width="6" height="4" rx="1" fill="#c9a24a" />
              <circle cx={d.x} cy={d.y + 21} r="7" fill={d.bauble} />
              <circle cx={d.x - 2.4} cy={d.y + 18.6} r="2" fill="#fff" opacity=".7" />
            </g>
          ) : (
            <g key={k} className="ld-garland-light" style={{ animationDelay: `${(k * 0.37) % 1.6}s` }}>
              <circle cx={d.x} cy={d.y} r="5" fill="#ffe7a0" opacity=".45" />
              <circle cx={d.x} cy={d.y} r="2.4" fill="#fff4c8" />
            </g>
          ))}
          {i > 0 && (
            <g transform="translate(0 8)">
              <path d="M0 0 C -14 -10, -18 8, 0 2 C 18 8, 14 -10, 0 0 Z" fill="#c8302e" />
              <path d="M-2 2 L-8 18 M2 2 L8 18" stroke="#c8302e" strokeWidth="4" strokeLinecap="round" />
              <circle r="3.5" fill="#a52424" />
            </g>
          )}
        </svg>
      ))}
    </div>
  )
}

// gentle snowfall over the whole invite (CSS-animated, taps go straight through)
const SNOW = (() => {
  let seed = 11
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  return Array.from({ length: 42 }, () => {
    const big = rnd() > 0.8
    return { x: rnd() * 100, s: big ? 5 + rnd() * 3 : 2 + rnd() * 3, o: 0.55 + rnd() * 0.4, d: 9 + rnd() * 9, dl: -rnd() * 18, sw: 10 + rnd() * 26 }
  })
})()

function Snow() {
  return (
    <div className="ld-snow" aria-hidden="true">
      {SNOW.map((f, i) => (
        <i key={i} style={{ left: `${f.x}%`, width: f.s, height: f.s, opacity: f.o, animationDuration: `${f.d}s`, animationDelay: `${f.dl}s`, '--sw': `${f.sw}px` }} />
      ))}
    </div>
  )
}

// Little line drawings around the RSVP: a gold paddle + ball (top left) and a few sparkles.
const SPARKLES = [
  { x: '38%', y: '14%', r: 7, c: 'gold' }, { x: '8%', y: '25%', r: 5, c: 'gold' }, { x: '88%', y: '30%', r: 6, c: 'gold' },
  { x: '11%', y: '66%', r: 5, c: 'org' }, { x: '92%', y: '72%', r: 4, c: 'gold' }, { x: '64%', y: '94%', r: 5, c: 'gold' },
]
const sparklePath = (r) => { const k = r * 0.28; return `M0 ${-r} Q${k} ${-k} ${r} 0 Q${k} ${k} 0 ${r} Q${-k} ${k} ${-r} 0 Q${-k} ${-k} 0 ${-r} Z` }

function RsvpTrinkets() {
  return (
    <div className="ld-trinkets" aria-hidden="true">
      <svg className="ld-trinket ld-trinket-paddle" viewBox="0 0 130 130">
        <g transform="translate(46 70) rotate(-28)">
          <rect className="ld-tl ld-tl-gold ld-tf" x="-26" y="-42" width="52" height="62" rx="24" />
          <path className="ld-tl ld-tl-gold" d="M-8 20 L-7 30 M8 20 L7 30" />
          <rect className="ld-tl ld-tl-gold ld-tf" x="-7" y="28" width="14" height="38" rx="5" />
          <path className="ld-tl ld-tl-gold" d="M-7 38 H7 M-7 46 H7 M-7 54 H7" />
        </g>
        <g transform="translate(96 30)">
          <circle className="ld-tl ld-tl-gold ld-tf" r="12" />
          <g className="ld-tl ld-tl-gold"><circle cx="-4" cy="-4" r="1.4" /><circle cx="4" cy="-5" r="1.4" /><circle cx="0" cy="2" r="1.4" /><circle cx="5" cy="4" r="1.4" /><circle cx="-5" cy="5" r="1.4" /></g>
          <path className="ld-tl ld-tl-gold" d="M-22 14 q-6 4 -12 2 M-20 20 q-6 3 -11 2" opacity=".7" />
        </g>
      </svg>
      {SPARKLES.map((s, i) => (
        <svg key={i} className="ld-sparkle" style={{ left: s.x, top: s.y }} width={s.r * 2 + 4} height={s.r * 2 + 4} viewBox={`${-s.r - 2} ${-s.r - 2} ${s.r * 2 + 4} ${s.r * 2 + 4}`}>
          <path className={`ld-tl ld-tl-${s.c} ld-tf`} strokeWidth="1.4" d={sparklePath(s.r)} />
        </svg>
      ))}
    </div>
  )
}

function YogaMat({ onUnroll }) {
  const [wide, setWide] = useState(isWide)
  setMatShape(wide)
  const { c, d, l, w: W, top: T, bottom: B } = MAT
  const matEl = useRef(null)

  useEffect(() => {
    const mq = window.matchMedia(MAT_WIDE_MQ)
    const onChange = () => setWide(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  // if the mat was already unrolled when the shape changed, keep it fully open in the new shape
  useLayoutEffect(() => {
    const mat = matEl.current
    if (!mat?.classList.contains('is-open')) return
    mat.querySelector('.ld-mat-roll').innerHTML = ''
    const clip = mat.querySelector('.ld-mat-cliprect')
    clip.setAttribute('x', 0)
    clip.setAttribute('width', W)
    mat.querySelector('.ld-mat-shadow').setAttribute('rx', W / 2 + 6)
  }, [wide, W])

  return (
    <div className="ld-rsvp">
      <RsvpTrinkets />
      <div className="ld-rsvp-head">
        <p className="ld-details-eyebrow">join us</p>
        <h3 className="ld-details-title ld-title-mix">roll out <em>with us</em></h3>
      </div>

      <div ref={matEl} className="ld-mat" role="button" tabIndex={0} aria-label="Tap to unroll the yoga mat"
        onClick={onUnroll} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onUnroll()}>
        <svg className="ld-mat-svg" viewBox={`-10 0 ${W + 20} ${B + 30}`}>
          <defs>
            <linearGradient id="ld-mat-cyl" x1="0" x2="1">
              <stop offset="0" stopColor={d} /><stop offset=".18" stopColor={c} /><stop offset=".42" stopColor={l} />
              <stop offset=".62" stopColor={c} /><stop offset="1" stopColor="#4f4287" />
            </linearGradient>
            <linearGradient id="ld-mat-strap" x1="0" x2="1">
              <stop offset="0" stopColor="#c9b896" /><stop offset=".3" stopColor="#f3e9d2" />
              <stop offset=".55" stopColor="#fffaf0" /><stop offset="1" stopColor="#b8a682" />
            </linearGradient>
            <linearGradient id="ld-mat-sheen" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={l} stopOpacity=".35" /><stop offset=".5" stopColor={c} stopOpacity="0" />
              <stop offset="1" stopColor={d} stopOpacity=".25" />
            </linearGradient>
            <pattern id="ld-mat-grip" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <path d="M0 0 H7" stroke="#fff" strokeOpacity=".1" /><path d="M0 0 V7" stroke="#000" strokeOpacity=".07" />
            </pattern>
            <filter id="ld-mat-soft" x="-50%" y="-200%" width="200%" height="500%"><feGaussianBlur stdDeviation="9" /></filter>
            <clipPath id="ld-mat-clip"><rect className="ld-mat-cliprect" x={W / 2} y="0" width="0" height={B + 30} /></clipPath>
          </defs>

          <ellipse className="ld-mat-shadow" cx={W / 2} cy={B + 12} rx="50" ry="10" fill="rgba(70,60,40,.28)" filter="url(#ld-mat-soft)" />
          <g clipPath="url(#ld-mat-clip)">
            <path d={MAT_FLAT.body} fill={d} transform="translate(0 6)" /> {/* thickness: the same rounded shape, 6px lower */}
            <path d={MAT_FLAT.body} fill={c} />
            <path d={MAT_FLAT.body} fill="url(#ld-mat-grip)" />
            <path d={MAT_FLAT.body} fill="url(#ld-mat-sheen)" />
            <path d={`M8 ${T + 0.5} L${W - 8} ${T + 0.5}`} stroke="#fff" strokeOpacity=".35" />
          </g>
          <g className="ld-mat-roll" dangerouslySetInnerHTML={{ __html: rollMarkup(MAT.w / 2, MAT_R) }} />
          <g className="ld-mat-strapg" dangerouslySetInnerHTML={{ __html: strapMarkup(MAT.w / 2, MAT_R) }} />
        </svg>

        <i className="ld-mat-ring" /><i className="ld-mat-ring" />

        <div className="ld-mat-copy" style={{ top: `${(T / (B + 30)) * 100}%`, height: `${((B - T) / (B + 30)) * 100}%` }}> {/* sits exactly on the mat */}
          <small>R S V P</small>
          <p>to rsvp for the sunday club,<br /><em>click the button below</em></p>
          <a className="ld-mat-btn" href={RSVP_URL} target="_blank" rel="noreferrer" style={{ color: c }}
            onClick={(e) => e.stopPropagation()}>RSVP</a>
          <div className="ld-mat-tags">
            <span>don&apos;t forget to tag us</span>
            <div>
              {IG_TAGS.map((h) => (
                <a key={h} href={`https://www.instagram.com/${h}/`} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>@{h}</a>
              ))}
            </div>
          </div>
        </div>
      </div>
      <p className="ld-mat-hint">tap to unroll</p>
    </div>
  )
}

// =====================================================================
//  ACTIVATION CENTRES · three market stalls, each game ends in affirmation chits
// =====================================================================
const STALLS = [
  { name: 'SMOOTHIE BAR', sub: 'ACTIVATION CENTRE 01', c: '#ee8b5a', d: '#c96a3e' },
  { name: 'PICKLE TOSS', sub: 'ACTIVATION CENTRE 02', c: '#5d94cb', d: '#3f74a8' },
  { name: 'THE TAROT', sub: 'ACTIVATION CENTRE 03', c: '#8f7fcf', d: '#6a5bab' },
]
const STAGE_TOP = 50 // the stall artwork starts this far down in its 390 × 780 design space
const STAGE_H = 780 - STAGE_TOP
const SHARE_URL = typeof window !== 'undefined' ? window.location.origin : ''

// --- affirmations (edit freely) ---
const HOLES = [
  { x: 95, y: 265, c: '#5d94cb', d: '#3f74a8', l1: 'I keep showing up,', l2: 'one shot at a time.' },
  { x: 195, y: 253, c: '#ee8b5a', d: '#c96a3e', l1: 'Joy finds me', l2: 'when I aim for it.' },
  { x: 295, y: 265, c: '#8f7fcf', d: '#6a5bab', l1: 'I trust my aim', l2: 'and my timing.' },
  { x: 140, y: 335, c: '#7fae94', d: '#5d8c73', l1: 'Small wins', l2: 'still count.' },
  { x: 250, y: 335, c: '#f2b83f', d: '#c48a1f', l1: 'I am exactly', l2: 'where I need to be.' },
]
const MISSES = [
  { l1: 'I am allowed', l2: 'to miss and try again.' },
  { l1: 'Every throw', l2: 'teaches me something.' },
  { l1: 'Missing is just', l2: 'part of the game.' },
]
const FRUITS = {
  banana: { l1: 'I have energy', l2: 'for what matters.' },
  strawberry: { l1: 'I am full', l2: 'of good things.' },
  spinach: { l1: 'I grow', l2: 'a little every day.' },
  mango: { l1: 'Sweet things are', l2: 'finding their way to me.' },
  blueberry: { l1: 'My mind is', l2: 'calm and clear.' },
  coconut: { l1: 'I protect', l2: 'my peace.' },
  oats: { l1: 'Slow and steady', l2: 'keeps me going.' },
  honey: { l1: 'I am gentle', l2: 'with myself.' },
  mint: { l1: 'I stay fresh', l2: 'and open.' },
}
const TAROT = [
  { name: 'THE SUNRISE', art: 'sunrise', l1: 'Every morning is', l2: 'a soft new start for me.' },
  { name: 'THE TIDE', art: 'waves', l1: 'I flow with change', l2: 'and come back stronger.' },
  { name: 'THE BLOOM', art: 'bloom', l1: 'I am growing', l2: 'at my own pace.' },
  { name: 'THE BREATH', art: 'breath', l1: 'I breathe in calm,', l2: 'I breathe out doubt.' },
  { name: 'THE PATH', art: 'path', l1: 'Every step forward', l2: 'is still progress.' },
  { name: 'THE MOON', art: 'moon', l1: 'I rest', l2: 'without guilt.' },
  { name: 'THE STAR', art: 'star', l1: 'Good things are', l2: 'already on their way.' },
  { name: 'THE WAVE', art: 'waves', l1: 'I ride the highs', l2: 'and float through the lows.' },
  { name: 'THE SUN', art: 'sun', l1: 'I am warm,', l2: 'bright and enough.' },
]

// --- small drawings (SVG strings) ---
const FRUIT_ART = {
  banana: '<path d="M-12 4 C-6 14 10 12 14 -8 C10 2 -2 6 -12 0 Z" fill="#f6d65a" stroke="#c9a24a" stroke-width="1.4"/><path d="M14 -8 L16 -12" stroke="#6b5a2a" stroke-width="2" stroke-linecap="round"/>',
  strawberry: '<path d="M0 14 C-12 4 -12 -6 -6 -8 C-3 -9 3 -9 6 -8 C12 -6 12 4 0 14 Z" fill="#e86a6a" stroke="#b94b4b" stroke-width="1.4"/><path d="M-6 -8 L-2 -12 L0 -8 L2 -12 L6 -8" fill="#7fae94" stroke="#5d8c73" stroke-width="1.2"/><g fill="#ffe39a"><circle cx="-3" cy="-1" r="1"/><circle cx="3" cy="1" r="1"/><circle cx="0" cy="6" r="1"/></g>',
  spinach: '<path d="M0 14 C-14 6 -12 -10 0 -14 C12 -10 14 6 0 14 Z" fill="#8fbf8f" stroke="#5d8c73" stroke-width="1.4"/><path d="M0 14 L0 -10 M0 -2 L-6 -6 M0 4 L6 0" stroke="#5d8c73" stroke-width="1.2" fill="none"/>',
  mango: '<ellipse cx="0" cy="2" rx="11" ry="13" fill="#f5a54a" stroke="#c97a2e" stroke-width="1.4" transform="rotate(20)"/><path d="M2 -11 C6 -16 12 -14 12 -14 C10 -10 6 -9 2 -11 Z" fill="#7fae94"/>',
  blueberry: '<circle cx="-5" cy="3" r="7" fill="#5d6fc0" stroke="#3f4f99" stroke-width="1.3"/><circle cx="6" cy="2" r="6.5" fill="#6a7cd0" stroke="#3f4f99" stroke-width="1.3"/><circle cx="1" cy="-7" r="6" fill="#5566b8" stroke="#3f4f99" stroke-width="1.3"/>',
  coconut: '<circle r="12" fill="#8a6440" stroke="#5e4228" stroke-width="1.4"/><path d="M-9 -2 A10 10 0 0 1 9 -2 Z" fill="#fffaf0"/><g fill="#5e4228"><circle cx="-3" cy="5" r="1.4"/><circle cx="3" cy="5" r="1.4"/></g>',
  oats: '<path d="M0 14 L0 -12" stroke="#b8975a" stroke-width="1.6"/>' + [-1, 1].flatMap((s) => [-8, -1, 6].map((y) => `<ellipse cx="${s * 4}" cy="${y}" rx="3" ry="5" fill="#e3c88f" stroke="#b8975a" transform="rotate(${s * 30} ${s * 4} ${y})"/>`)).join(''),
  honey: '<rect x="-9" y="-6" width="18" height="18" rx="4" fill="#f2b83f" stroke="#c48a1f" stroke-width="1.4"/><rect x="-7" y="-11" width="14" height="5" rx="1.5" fill="#c9b896"/><path d="M-5 2 h10" stroke="#fffaf0" stroke-width="2"/>',
  mint: '<path d="M-2 12 C-14 4 -10 -8 -2 -6 Z M2 12 C14 4 10 -8 2 -6 Z M0 -4 C-6 -14 6 -14 0 -4 Z" fill="#7fc8a9" stroke="#4f9a7a" stroke-width="1.3"/>',
}
const fruitSvg = (k, s) => `<svg width="${s}" height="${s}" viewBox="-16 -16 32 32">${FRUIT_ART[k]}</svg>`
const ballSvg = (c, s, dots = '#fffaf0') =>
  `<svg width="${s}" height="${s}" viewBox="-14 -14 28 28"><circle r="12" fill="${c}" stroke="#4b2e1a" stroke-opacity=".25"/><g fill="${dots}" opacity=".85"><circle cx="-4" cy="-4" r="1.6"/><circle cx="4" cy="-5" r="1.6"/><circle cx="0" cy="2" r="1.6"/><circle cx="5" cy="4" r="1.6"/><circle cx="-5" cy="5" r="1.6"/></g></svg>`
const chitIcon = (ch) => (ch.icon === 'fruit' ? fruitSvg(ch.fruit, 26) : ch.icon === 'tarot' ? `<span style="display:block;width:38px;margin:0 auto">${tarotArt(ch.art || 'sun', ch.d)}</span>` : ballSvg(ch.c, 24))

function tarotArt(kind, d) {
  const rays = (cx, cy, r1, r2, from, to, n) => Array.from({ length: n }, (_, i) => { const a = from + ((to - from) * i) / (n - 1); return `<path d="M${(cx + Math.cos(a) * r1).toFixed(0)} ${(cy - Math.sin(a) * r1).toFixed(0)} L${(cx + Math.cos(a) * r2).toFixed(0)} ${(cy - Math.sin(a) * r2).toFixed(0)}"/>` }).join('')
  const g = `fill="none" stroke="${d}" stroke-width="2" stroke-linecap="round"`
  const art = {
    sunrise: `<path d="M10 80 H110" ${g}/><path d="M28 80 A32 32 0 0 1 92 80" fill="#fde28a" stroke="${d}" stroke-width="2"/><g ${g}>${rays(60, 80, 40, 52, 0.4, 2.74, 7)}</g>`,
    sun: `<circle cx="60" cy="50" r="22" fill="#fde28a" stroke="${d}" stroke-width="2"/><g ${g}>${rays(60, 50, 30, 42, 0, Math.PI * 2 - 0.5, 12)}</g>`,
    waves: `<g ${g}><path d="M10 50 Q25 38 40 50 T70 50 T100 50 T120 50"/><path d="M10 66 Q25 54 40 66 T70 66 T100 66 T120 66" opacity=".7"/><path d="M10 82 Q25 70 40 82 T70 82 T100 82 T120 82" opacity=".45"/></g><circle cx="88" cy="24" r="9" fill="#fde28a" stroke="${d}" stroke-width="2"/>`,
    bloom: `<g ${g}><path d="M60 92 V52"/><path d="M60 72 Q44 66 42 54 Q56 56 60 70"/></g>${[0, 72, 144, 216, 288].map((r) => `<ellipse cx="60" cy="34" rx="8" ry="14" fill="#fde28a" stroke="${d}" stroke-width="1.6" transform="rotate(${r} 60 46)"/>`).join('')}<circle cx="60" cy="46" r="6" fill="${d}"/>`,
    breath: `<g ${g}><circle cx="60" cy="52" r="10"/><circle cx="60" cy="52" r="22" opacity=".7"/><circle cx="60" cy="52" r="34" opacity=".4"/></g><circle cx="60" cy="52" r="4" fill="#fde28a" stroke="${d}"/>`,
    path: `<g ${g}><path d="M40 92 L56 20 M80 92 L64 20"/><path d="M45 70 H75 M50 48 H70 M54 32 H66" opacity=".6"/></g><circle cx="60" cy="16" r="7" fill="#fde28a" stroke="${d}" stroke-width="2"/>`,
    moon: `<path d="M70 18 A32 32 0 1 0 82 78 A26 26 0 1 1 70 18 Z" fill="#fde28a" stroke="${d}" stroke-width="2"/><g fill="${d}"><circle cx="92" cy="30" r="2"/><circle cx="30" cy="24" r="1.6"/><circle cx="96" cy="70" r="1.6"/></g>`,
    star: `<path d="M60 10 L70 40 L102 40 L76 58 L86 90 L60 70 L34 90 L44 58 L18 40 L50 40 Z" fill="#fde28a" stroke="${d}" stroke-width="2" stroke-linejoin="round"/>`,
  }
  return `<svg width="100%" viewBox="0 0 120 100">${art[kind]}</svg>`
}

function awningSvg(c, d, w, n, drop, y) {
  const sw = w / n
  let s = `<rect x="0" y="${y}" width="${w}" height="14" fill="${d}"/>`
  for (let i = 0; i < n; i++) {
    s += `<path d="M${(i * sw).toFixed(1)} ${y + 12} L${((i + 1) * sw).toFixed(1)} ${y + 12} L${((i + 1) * sw).toFixed(1)} ${y + drop} A${(sw / 2).toFixed(1)} ${(sw / 2.6).toFixed(1)} 0 0 1 ${(i * sw).toFixed(1)} ${y + drop} Z" fill="${i % 2 ? '#fffaf0' : c}"/>`
  }
  return s + `<path d="M0 ${y + 14} H${w}" stroke="rgba(0,0,0,.12)" stroke-width="2"/>`
}

// Full stall (390 × 780 design space): roof, striped awning, posts, back wall, hanging sign, counter.
function stallSvg(st, top = 130, bottom = 706, counter = 64) {
  const wood = '#c9a46e', woodd = '#9a7445', h = bottom - top, sy = top + 12
  return `<svg width="390" height="780" viewBox="0 0 390 780" style="overflow:visible">
    <defs><pattern id="ld-planks" width="390" height="16" patternUnits="userSpaceOnUse"><path d="M0 15.5 H390" stroke="#9a7445" stroke-opacity=".35"/></pattern></defs>
    <rect x="14" y="${top}" width="362" height="${h}" rx="4" fill="#fffaf0" opacity=".6"/>
    <rect x="14" y="${top}" width="362" height="${h}" fill="url(#ld-planks)" opacity=".5"/>
    <rect x="8" y="${top - 8}" width="14" height="${h + 20}" rx="3" fill="${wood}"/><rect x="368" y="${top - 8}" width="14" height="${h + 20}" rx="3" fill="${wood}"/>
    <rect x="8" y="${top - 8}" width="4" height="${h + 20}" fill="${woodd}" opacity=".5"/><rect x="368" y="${top - 8}" width="4" height="${h + 20}" fill="${woodd}" opacity=".5"/>
    <path d="M0 ${top - 30} L195 ${top - 70} L390 ${top - 30} Z" fill="${st.d}"/>
    <path d="M0 ${top - 30} L195 ${top - 70} L390 ${top - 30}" fill="none" stroke="#fffaf0" stroke-opacity=".5" stroke-width="2"/>
    ${awningSvg(st.c, st.d, 390, 10, 40, top - 30)}
    <rect x="0" y="${bottom - 6}" width="390" height="${counter}" rx="6" fill="${wood}"/>
    <rect x="0" y="${bottom - 6}" width="390" height="10" rx="4" fill="${woodd}"/>
    <rect x="18" y="${bottom + 12}" width="354" height="${counter - 30}" rx="6" fill="${st.c}"/>
    <text x="195" y="${bottom + 12 + (counter - 30) / 2}" text-anchor="middle" dominant-baseline="central" font-family="'Plus Jakarta Sans', sans-serif" font-weight="600" font-size="15" letter-spacing="3" fill="#fffaf0">${st.name}</text>
    <path d="M150 ${top + 10} L150 ${sy + 4} M240 ${top + 10} L240 ${sy + 4}" stroke="#8a6a2e" stroke-width="1.4"/>
    <rect x="120" y="${sy + 2}" width="150" height="40" rx="6" fill="#fffaf0" stroke="${st.d}" stroke-width="2"/>
    <text x="195" y="${sy + 17}" text-anchor="middle" dominant-baseline="central" font-family="'Plus Jakarta Sans', sans-serif" font-weight="700" font-size="13" letter-spacing="1.4" fill="${st.d}">${st.name}</text>
    <text x="195" y="${sy + 31}" text-anchor="middle" dominant-baseline="central" font-family="'Plus Jakarta Sans', sans-serif" font-weight="600" font-size="6" letter-spacing="2" fill="#8a6a2e">${st.sub}</text>
  </svg>`
}

function miniStallSvg(st, icon) {
  const w = 112, h = 176
  return `<svg width="100%" viewBox="-4 -12 ${w + 8} ${h + 14}" style="overflow:visible">
    <rect x="6" y="20" width="${w - 12}" height="${h - 60}" fill="#fffaf0" opacity=".75"/>
    <rect x="2" y="18" width="7" height="${h - 46}" rx="2" fill="#c9a46e"/><rect x="${w - 9}" y="18" width="7" height="${h - 46}" rx="2" fill="#c9a46e"/>
    <path d="M-2 14 L${w / 2} -8 L${w + 2} 14 Z" fill="${st.d}"/>${awningSvg(st.c, st.d, w, 5, 30, 10)}
    <g transform="translate(${w / 2} ${h / 2 - 4})">${icon}</g>
    <rect x="-2" y="${h - 44}" width="${w + 4}" height="44" rx="4" fill="#c9a46e"/><rect x="6" y="${h - 36}" width="${w - 12}" height="28" rx="4" fill="${st.c}"/>
    <text x="${w / 2}" y="${h - 22}" text-anchor="middle" dominant-baseline="central" font-family="'Plus Jakarta Sans', sans-serif" font-weight="700" font-size="9.5" letter-spacing=".8" fill="#fffaf0">${st.name}</text></svg>`
}
const MINI_ICONS = [
  `<g transform="scale(1.3)">${FRUIT_ART.strawberry}</g>`,
  '<g transform="scale(1.3)"><circle r="12" fill="#e8f27a" stroke="#3f74a8" stroke-width="1.4"/><g fill="#3f74a8"><circle cx="-4" cy="-4" r="1.6"/><circle cx="4" cy="-5" r="1.6"/><circle cx="0" cy="2" r="1.6"/><circle cx="5" cy="4" r="1.6"/><circle cx="-5" cy="5" r="1.6"/></g></g>',
  '<g transform="scale(1.1)"><rect x="-12" y="-18" width="24" height="36" rx="3" fill="#8f7fcf" transform="rotate(-10)"/><rect x="-10" y="-18" width="24" height="36" rx="3" fill="#fffaf0" stroke="#6a5bab" stroke-width="1.5" transform="rotate(8)"/><circle cx="3" cy="0" r="5" fill="#fde28a" stroke="#6a5bab" transform="rotate(8)"/></g>',
]

function basketSvg(k) {
  const pile = [[26, 26], [46, 22], [66, 26], [36, 16], [56, 15]].map(([x, y]) => `<g transform="translate(${x} ${y}) scale(.72)">${FRUIT_ART[k]}</g>`).join('')
  const weave = Array.from({ length: 8 }, (_, i) => `<path d="M${8 + i * 9} 30 L${6 + i * 9} 52" stroke="#a6824f" stroke-width="1" opacity=".6"/>`).join('')
  const rows = [0, 1, 2].map((j) => `<path d="M4 ${34 + j * 6} Q46 ${38 + j * 6} 88 ${34 + j * 6}" fill="none" stroke="#b8925a" stroke-width="1.2" opacity=".7"/>`).join('')
  return `<svg width="100%" viewBox="0 0 92 74" style="overflow:visible">
    <path d="M14 26 C14 -4 78 -4 78 26" fill="none" stroke="#9a7445" stroke-width="3"/>${pile}
    <path d="M2 28 L90 28 L82 56 Q46 62 10 56 Z" fill="#d7b27a" stroke="#9a7445" stroke-width="1.6"/>${weave}${rows}
    <rect x="0" y="25" width="92" height="7" rx="3" fill="#c49a5e" stroke="#9a7445" stroke-width="1.2"/>
    <rect x="18" y="58" width="56" height="14" rx="3" fill="#fffaf0" stroke="#9a7445" stroke-width=".8"/>
    <text x="46" y="68" text-anchor="middle" font-family="Bebas Neue" font-size="9.5" letter-spacing=".8" fill="#4b2e1a">${k.toUpperCase()}</text></svg>`
}

function blenderSvg(fill) {
  const h = 48 * fill
  return `<svg width="120" height="150" viewBox="0 0 120 150">
    <path d="M20 10 L100 10 L90 110 L30 110 Z" fill="rgba(255,255,255,.55)" stroke="#a6b4c3" stroke-width="2"/>
    <path d="M${27 + (1 - fill) * 3} ${110 - h} L${93 - (1 - fill) * 3} ${110 - h} L90 110 L30 110 Z" fill="#f6a3a3"/>
    <rect x="14" y="4" width="92" height="9" rx="4" fill="#c9cfd6"/><rect x="24" y="110" width="72" height="34" rx="6" fill="#ee8b5a"/><circle cx="60" cy="127" r="6" fill="#fffaf0"/></svg>`
}
const GLASS_SVG = `<svg width="90" height="140" viewBox="0 0 90 140"><path d="M10 20 L80 20 L70 132 L20 132 Z" fill="#f6b38f" stroke="#c96a3e" stroke-width="1.8"/><path d="M10 20 L80 20 L77 50 L13 50 Z" fill="#ffd2b4"/><path d="M55 0 L48 70" stroke="#5d94cb" stroke-width="5" stroke-linecap="round"/><circle cx="20" cy="18" r="9" fill="#7fc8a9"/></svg>`

function tarotBackSvg() {
  const lines = Array.from({ length: 13 }, (_, k) => { const i = 10 + k * 12; return `<path d="M${i} 10 L${i - 60} 150"/><path d="M${i - 60} 10 L${i} 150"/>` }).join('')
  const rays = Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return `<path d="M${(50 + Math.cos(a) * 22).toFixed(1)} ${(80 + Math.sin(a) * 22).toFixed(1)} L${(50 + Math.cos(a) * 29).toFixed(1)} ${(80 + Math.sin(a) * 29).toFixed(1)}" stroke="#fffaf0" stroke-width="1.6" stroke-linecap="round"/>` }).join('')
  return `<svg width="100%" height="100%" viewBox="0 0 100 160"><defs><clipPath id="ld-tc"><rect width="100" height="160" rx="9"/></clipPath></defs><g clip-path="url(#ld-tc)"><rect width="100" height="160" fill="#8f7fcf"/><g stroke="#fffaf0" stroke-opacity=".25">${lines}</g></g><rect x="6" y="6" width="88" height="148" rx="5" fill="none" stroke="#fffaf0" stroke-opacity=".8" stroke-width="1.4"/><circle cx="50" cy="80" r="17" fill="#8f7fcf" stroke="#fffaf0" stroke-width="1.6"/><circle cx="50" cy="80" r="9" fill="#fffaf0"/>${rays}</svg>`
}
const TAROT_BACK = tarotBackSvg()

// --- shared bits ---
function Chit({ ch, w = 120, rot = 0, x, y }) {
  return (
    <div className="ld-chit" style={{ '--pc': ch.c, '--pd': ch.d, width: w, left: x, top: y, transform: `rotate(${rot}deg)` }}>
      <i className="ld-chit-pin" />
      <span className="ld-chit-icon" dangerouslySetInnerHTML={{ __html: chitIcon(ch) }} />
      <p style={{ fontSize: Math.round(w * 0.115) }}>{ch.l1}<br /><em>{ch.l2}</em></p>
      <small>{ch.foot}</small>
    </div>
  )
}

function ResultButtons({ top, pinned, onPin, onShare, onNext, next }) {
  return (
    <div className="ld-res-btns" style={{ top }}>
      <div className="ld-res-row">
        <button type="button" className="ld-rb ld-rb-pin" onClick={onPin} disabled={pinned}>{pinned ? 'PINNED ✓' : 'PIN TO THE WALL'}</button>
        <button type="button" className="ld-rb ld-rb-share" onClick={onShare}>SHARE</button>
      </div>
      <button type="button" className="ld-rb ld-rb-next" style={{ background: next.c }} onClick={onNext}>{next.label} →</button>
    </div>
  )
}

// --- game 1 · pickle toss (3 shots, swipe up from the paddle) ---
function PickleToss({ k, done, onFinish, onAgain, buttons }) {
  const [shots, setShots] = useState([])
  const [aim, setAim] = useState(null)
  const [lit, setLit] = useState(-1)
  const ball = useRef(null)
  const drag = useRef(null)
  const flying = useRef(false)
  const B = { x: 195, y: 570 }

  const findHole = (t) => HOLES.findIndex((h) => Math.abs(h.x - t.x) < 30 && Math.abs(h.y - t.y) < 18)
  const target = (e) => {
    const dx = (e.clientX - drag.current.x) / k, dy = (e.clientY - drag.current.y) / k
    if (dy > -20) return null
    return { x: Math.max(40, Math.min(350, B.x + dx * 1.6)), y: Math.max(200, Math.min(390, B.y + dy * 1.6)) }
  }
  const down = (e) => {
    if (flying.current || shots.length >= 3) return
    drag.current = { x: e.clientX, y: e.clientY }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const move = (e) => { if (drag.current) setAim(target(e)) }
  const up = (e) => {
    if (!drag.current) return
    const t = target(e)
    drag.current = null
    setAim(null)
    if (t) toss(t)
  }
  function toss(t) {
    flying.current = true
    const hi = findHole(t)
    const end = hi >= 0 ? HOLES[hi] : t
    const el = ball.current
    const dur = 0.75
    gsap.timeline({
      onComplete: () => {
        const ch = hi >= 0
          ? { ...HOLES[hi], icon: 'ball', foot: `PICKLE TOSS · HOLE ${hi + 1}` }
          : { ...MISSES[shots.length % MISSES.length], c: '#c9b896', d: '#9a7445', icon: 'ball', foot: 'PICKLE TOSS · TRY AGAIN' }
        const next = [...shots, ch]
        setShots(next)
        gsap.set(el, { x: 0, y: 0, scale: 1, opacity: 1 })
        flying.current = false
        if (next.length === 3) setTimeout(() => onFinish(next), 700)
      },
    })
      .to(el, { x: end.x - B.x, duration: dur, ease: 'none' }, 0)
      .to(el, { y: Math.min(end.y, B.y) - 90 - B.y, duration: dur * 0.5, ease: 'power2.out' }, 0)
      .to(el, { y: end.y - B.y, duration: dur * 0.5, ease: 'power2.in' }, dur * 0.5)
      .to(el, { scale: 0.55, duration: dur, ease: 'none' }, 0)
      .add(() => { if (hi >= 0) { setLit(hi); setTimeout(() => setLit(-1), 900) } }, dur)
      .to(el, hi >= 0 ? { scale: 0, duration: 0.25 } : { y: `+=30`, opacity: 0, duration: 0.4 }, dur)
  }

  if (done) {
    const pos = [[30, 196, -3], [210, 204, 3], [120, 378, -1]]
    return (
      <>
        {done.map((ch, i) => <Chit key={i} ch={ch} w={150} rot={pos[i][2]} x={pos[i][0]} y={pos[i][1]} />)}
        {buttons(552)}
        <button type="button" className="ld-again" style={{ top: 660 }} onClick={onAgain}>or play again</button>
      </>
    )
  }
  const aimHole = aim ? findHole(aim) : -1
  return (
    <>
      <svg className="ld-toss-board" width="390" height="780" viewBox="0 0 390 780">
        <defs><pattern id="ld-board" width="40" height="10" patternUnits="userSpaceOnUse"><path d="M0 9.5 H40" stroke="#c9b896" /></pattern></defs>
        <path d="M50 205 L340 205 L356 385 L34 385 Z" fill="#f4ead2" stroke="#c9b896" strokeWidth="2" />
        <path d="M50 205 L340 205 L356 385 L34 385 Z" fill="url(#ld-board)" opacity=".6" />
        {HOLES.map((h, i) => (
          <g key={i}>
            <ellipse cx={h.x} cy={h.y} rx="28" ry="15" fill={h.c} opacity={lit === i || aimHole === i ? 0.6 : 0.25} />
            <ellipse cx={h.x} cy={h.y} rx="21" ry="11" fill="#3b2a1e" />
            <ellipse cx={h.x} cy={h.y - 3} rx="21" ry="8.5" fill="none" stroke={h.c} strokeWidth="2.2" />
          </g>
        ))}
        {aim && <path d={`M${B.x} ${B.y} Q${(B.x + aim.x) / 2} ${Math.min(aim.y, B.y) - 90} ${aim.x} ${aim.y}`} fill="none" stroke="#4b2e1a" strokeWidth="1.4" strokeDasharray="3 6" opacity=".55" />}
        <g transform="translate(195 612) rotate(-12)">
          <rect x="-24" y="-32" width="48" height="56" rx="20" fill="#5d94cb" stroke="#3f74a8" strokeWidth="2" />
          <rect x="-6" y="22" width="12" height="30" rx="4" fill="#4b2e1a" />
        </g>
      </svg>
      <div ref={ball} className="ld-toss-ball" dangerouslySetInnerHTML={{ __html: ballSvg('#e8f27a', 22, '#3f74a8') }} />
      <div className="ld-toss-pad" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
      <p className="ld-stall-hint" style={{ top: 428 }}>swipe up from the paddle to toss</p>
      <div className="ld-toss-shots">
        <span>SHOTS</span>
        {[0, 1, 2].map((i) => <i key={i} style={{ opacity: i < 3 - shots.length ? 1 : 0.25 }} dangerouslySetInnerHTML={{ __html: ballSvg('#e8f27a', 16, '#3f74a8') }} />)}
      </div>
    </>
  )
}

// --- game 2 · smoothie bar (pick any 5) ---
function SmoothieBar({ done, onFinish, onAgain, buttons }) {
  const [picks, setPicks] = useState([])
  const [open, setOpen] = useState(null)
  const blender = useRef(null)
  const keys = Object.keys(FRUITS)

  const add = () => {
    const next = [...picks, open]
    setPicks(next)
    setOpen(null)
    if (next.length === 5) {
      gsap.fromTo(blender.current, { rotation: -3 }, { rotation: 3, duration: 0.06, yoyo: true, repeat: 17, ease: 'none', transformOrigin: '50% 100%',
        onComplete: () => { gsap.set(blender.current, { rotation: 0 }); onFinish(next.map((f) => ({ ...FRUITS[f], icon: 'fruit', fruit: f, c: '#ee8b5a', d: '#c96a3e', foot: `SMOOTHIE BAR · ${f.toUpperCase()}` }))) } })
    }
  }

  if (done) {
    const pos = [[24, 318, -4], [143, 310, 2], [262, 320, -2], [84, 428, 3], [204, 434, -3]]
    return (
      <>
        <div className="ld-glass" dangerouslySetInnerHTML={{ __html: GLASS_SVG }} />
        {done.map((ch, i) => <Chit key={i} ch={ch} w={104} rot={pos[i][2]} x={pos[i][0]} y={pos[i][1]} />)}
        {buttons(566)}
        <button type="button" className="ld-again" style={{ top: 674 }} onClick={onAgain}>or make another</button>
      </>
    )
  }
  return (
    <>
      <div ref={blender} className="ld-blender" dangerouslySetInnerHTML={{ __html: blenderSvg(picks.length / 5) }} />
      <div className="ld-picks">
        {[0, 1, 2, 3, 4].map((i) => <span key={i} className={picks[i] ? 'on' : ''} dangerouslySetInnerHTML={{ __html: picks[i] ? fruitSvg(picks[i], 18) : '' }} />)}
      </div>
      <div className="ld-baskets">
        {keys.map((f) => (
          <button key={f} type="button" className="ld-basket" disabled={picks.includes(f) || picks.length >= 5}
            onClick={() => setOpen(f)} dangerouslySetInnerHTML={{ __html: basketSvg(f) }} />
        ))}
      </div>
      <p className="ld-stall-hint" style={{ top: 380 }}>{picks.length} of 5 picked · tap a basket</p>
      {open && (
        <div className="ld-fruit-card">
          <span dangerouslySetInnerHTML={{ __html: fruitSvg(open, 56) }} />
          <b>{open.toUpperCase()}</b>
          <p>{FRUITS[open].l1}<br /><em>{FRUITS[open].l2}</em></p>
          <div>
            <button type="button" className="ld-rb" style={{ background: '#ee8b5a', color: '#fff' }} onClick={add}>ADD TO MY SMOOTHIE</button>
            <button type="button" className="ld-fruit-back" onClick={() => setOpen(null)}>back to the baskets</button>
          </div>
        </div>
      )}
    </>
  )
}

// --- game 3 · the tarot (pick one card from the fan) ---
function Tarot({ done, onFinish, onAgain, buttons }) {
  const fan = useRef(null)
  const front = useRef(null)
  const pick = (i, e) => {
    const card = TAROT[Math.floor(Math.random() * TAROT.length)]
    gsap.timeline()
      .to(e.currentTarget, { y: -40, duration: 0.3, ease: 'power2.out' })
      .to(fan.current, { opacity: 0, duration: 0.3 })
      .add(() => onFinish([{ ...card, icon: 'tarot', c: '#8f7fcf', d: '#6a5bab', foot: `THE TAROT · ${card.name}` }]))
  }
  useLayoutEffect(() => {
    if (done && front.current) gsap.fromTo(front.current, { rotateY: 90, scale: 0.7, opacity: 0 }, { rotateY: 0, scale: 1, opacity: 1, duration: 0.7, ease: 'back.out(1.4)' })
  }, [done])

  const drape = (
    <svg className="ld-tarot-drape" width="390" height="780" viewBox="0 0 390 780">
      <path d="M22 190 Q60 280 34 440 L22 440 Z" fill="#8f7fcf" opacity=".55" />
      <path d="M368 190 Q330 280 356 440 L368 440 Z" fill="#8f7fcf" opacity=".55" />
      {[[60, 220], [330, 250], [80, 350], [310, 380], [120, 260], [270, 220], [200, 210]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.6" fill="#fde28a" />)}
    </svg>
  )
  if (done) {
    const c = done[0]
    return (
      <>
        {drape}
        <div ref={front} className="ld-tarot-front">
          <i /><i />
          <small>YOUR CARD FOR 2027</small>
          <div className="ld-tarot-art" dangerouslySetInnerHTML={{ __html: tarotArt(c.art, '#6a5bab') }} />
          <b>{c.name}</b>
          <p>{c.l1}<br /><em>{c.l2}</em></p>
        </div>
        {buttons(500)}
        <button type="button" className="ld-again" style={{ top: 608 }} onClick={onAgain}>or pick again</button>
      </>
    )
  }
  return (
    <>
      {drape}
      <div ref={fan} className="ld-tarot-fan">
        {Array.from({ length: 9 }, (_, i) => (
          <button key={i} type="button" className="ld-tarot-back" style={{ '--a': `${-36 + i * 9}deg` }}
            aria-label="Pick this card" onClick={(e) => pick(i, e)} dangerouslySetInnerHTML={{ __html: TAROT_BACK }} />
        ))}
      </div>
      <svg className="ld-tarot-cloth" width="390" height="780" viewBox="0 0 390 780">
        <path d="M30 500 Q195 478 360 500 L372 580 Q195 600 18 580 Z" fill="#8f7fcf" />
        <path d="M18 580 Q195 600 372 580" fill="none" stroke="#fde28a" strokeWidth="2" />
        {Array.from({ length: 39 }, (_, i) => { const x = 24 + i * 9; return <path key={i} d={`M${x} ${(580 + 20 * (1 - ((x - 195) / 177) ** 2)).toFixed(1)} l0 12`} stroke="#fde28a" strokeWidth="1.6" strokeLinecap="round" /> })}
      </svg>
      <p className="ld-stall-hint" style={{ top: 640 }}>breathe in, and tap the card that calls you</p>
    </>
  )
}

function ActivationCentres() {
  const [active, setActive] = useState(0)
  const [plays, setPlays] = useState([null, null, null]) // latest finished play per stall: { id, chits }
  const [live, setLive] = useState([false, false, false]) // is that result showing inside the stall right now?
  const [round, setRound] = useState([0, 0, 0]) // bumps to give a stall a fresh game
  const [wall, setWall] = useState([null, null, null]) // one pinned play per stall (re-pinning replaces it) · this visit only
  const [toast, setToast] = useState('')
  const toastT = useRef(null)
  const [k, setK] = useState(1)
  const stageWrap = useRef(null)
  const wallRef = useRef(null)
  const stallBlock = useRef(null)

  useLayoutEffect(() => {
    const el = stageWrap.current
    const scene = el.closest('.ld-ticket-scene') || document.documentElement
    const fit = () => setK(Math.min(el.clientWidth / 390, (scene.clientHeight - 84) / STAGE_H, 1.5))
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    ro.observe(scene)
    return () => ro.disconnect()
  }, [])

  const say = (t) => { setToast(t); clearTimeout(toastT.current); toastT.current = setTimeout(() => setToast(''), 1800) }
  // scroll only the page's own scroller (scrollIntoView would also nudge the fixed frame and show the sky underneath)
  const scrollTo = (node, gap) => {
    const scene = node.closest('.ld-ticket-scene')
    scene.scrollTo({ top: node.getBoundingClientRect().top - scene.getBoundingClientRect().top + scene.scrollTop - gap, behavior: 'smooth' })
  }
  // switching stalls: any finished stall you leave gets a fresh game (its last cards wait below it)
  const open = (j) => {
    setRound((r) => r.map((x, i) => (i !== j && live[i] ? x + 1 : x)))
    setLive((l) => l.map((x, i) => (i === j ? x : false)))
    setActive(j)
  }
  const go = (i) => { open(i); scrollTo(stallBlock.current, 6) }
  const finish = (i) => (chits) => {
    setPlays((p) => p.map((x, j) => (j === i ? { id: `${Date.now()}-${i}`, chits } : x)))
    setLive((l) => l.map((x, j) => (j === i ? true : x)))
  }
  const playAgain = (i) => {
    setLive((l) => l.map((x, j) => (j === i ? false : x)))
    setRound((r) => r.map((x, j) => (j === i ? x + 1 : x)))
  }
  const isPinned = (i) => !!(plays[i] && wall[i] && wall[i].id === plays[i].id)
  const pin = (i) => {
    setWall((w) => w.map((x, j) => (j === i ? plays[i] : x))) // replaces this stall's cards on the wall
    say(wall[i] ? 'swapped on the wellness wall' : 'pinned to the wellness wall')
  }
  const share = async (i) => {
    const text = `My Sunday Club affirmations:\n${plays[i].chits.map((c) => `· ${c.l1} ${c.l2}`).join('\n')}`
    try {
      if (navigator.share) await navigator.share({ title: 'The Sunday Club', text, url: SHARE_URL })
      else { await navigator.clipboard.writeText(`${text}\n${SHARE_URL}`); say('copied, ready to paste') }
    } catch { /* share sheet closed */ }
  }
  const NEXT = [
    { label: 'NEXT STALL · PICKLE TOSS', c: STALLS[1].c, go: () => go(1) },
    { label: 'NEXT STALL · THE TAROT', c: STALLS[2].c, go: () => go(2) },
    { label: 'SEE THE WELLNESS WALL', c: '#4b2e1a', go: () => scrollTo(wallRef.current, 8) },
  ]
  const buttons = (i) => (top) => (
    <ResultButtons top={top} pinned={isPinned(i)} onPin={() => pin(i)} onShare={() => share(i)} onNext={NEXT[i].go} next={NEXT[i]} />
  )
  const st = STALLS[active]
  const last = !live[active] && plays[active] // cards from the last play, shown under a fresh game
  const wallChits = wall.flatMap((p) => (p ? p.chits.map((ch, j) => ({ ...ch, id: `${p.id}-${j}` })) : []))

  return (
    <section className="ld-ac">
      <div className="ld-ac-head">
        <p className="ld-details-eyebrow">play &amp; collect</p>
        <h3 className="ld-details-title ld-title-mix">the activation <em>centres</em></h3>
      </div>

      <div className="ld-street">
        {STALLS.map((s, i) => (
          <button key={s.name} type="button" className={`ld-mini ld-mini-${i}`} onClick={() => go(i)}
            dangerouslySetInnerHTML={{ __html: miniStallSvg(s, MINI_ICONS[i]) }} aria-label={`Open ${s.name}`} />
        ))}
      </div>
      <p className="ld-mat-hint" style={{ marginTop: 14, textAlign: 'center' }}>tap a stall to step in</p>

      <div ref={stallBlock} className="ld-stall-block">
        <div className="ld-switch">
          {STALLS.map((s, i) => (
            <button key={s.name} type="button" className={i === active ? 'on' : ''} style={{ '--c': s.c, '--d': s.d }} onClick={() => open(i)}>
              {i !== active && <i />}{s.name}
            </button>
          ))}
        </div>
        <div ref={stageWrap} className="ld-stage-wrap" style={{ height: STAGE_H * k }}>
          <div className="ld-stage" style={{ left: `calc(50% - ${195 * k}px)`, transform: `scale(${k})` }}>
            <div className="ld-stage-inner" style={{ transform: `translateY(${-STAGE_TOP}px)` }}>
              <div className="ld-stall-bg" dangerouslySetInnerHTML={{ __html: stallSvg(st) }} />
              <div className="ld-stall-game">
                <div style={{ display: active === 0 ? 'contents' : 'none' }}>
                  <SmoothieBar key={round[0]} done={live[0] && plays[0].chits} onFinish={finish(0)} buttons={buttons(0)} onAgain={() => playAgain(0)} />
                </div>
                <div style={{ display: active === 1 ? 'contents' : 'none' }}>
                  <PickleToss key={round[1]} k={k} done={live[1] && plays[1].chits} onFinish={finish(1)} buttons={buttons(1)} onAgain={() => playAgain(1)} />
                </div>
                <div style={{ display: active === 2 ? 'contents' : 'none' }}>
                  <Tarot key={round[2]} done={live[2] && plays[2].chits} onFinish={finish(2)} buttons={buttons(2)} onAgain={() => playAgain(2)} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* your last play at this stall, under a fresh game */}
        {last && (
          <div className="ld-last" style={{ '--c': st.c, '--d': st.d }}>
            <p className="ld-details-eyebrow">your last {st.name.toLowerCase()}</p>
            <div className="ld-last-row">
              {last.chits.map((ch, i) => (
                <div key={i} className="ld-last-slot"><Chit ch={ch} w={last.chits.length > 3 ? 92 : 104} rot={((i * 37) % 7) - 3} /></div>
              ))}
            </div>
            <div className="ld-last-btns">
              <button type="button" className="ld-rb ld-rb-pin" onClick={() => pin(active)} disabled={isPinned(active)}>{isPinned(active) ? 'ON THE WALL ✓' : 'PIN THESE INSTEAD'}</button>
              <button type="button" className="ld-rb ld-rb-share" onClick={() => share(active)}>SHARE</button>
            </div>
          </div>
        )}
      </div>

      <div ref={wallRef} className="ld-wall-sec">
        <p className="ld-details-eyebrow">affirmations</p>
        <h3 className="ld-details-title ld-title-mix">the wellness <em>wall</em></h3>
        <div className="ld-wall">
          <span className="ld-wall-count">PINNED · {wallChits.length}</span>
          {wallChits.length === 0 && <p className="ld-wall-empty">play a stall and pin your affirmations here</p>}
          <div className="ld-wall-grid">
            {wallChits.map((ch, i) => (
              <div key={ch.id} className="ld-wall-slot">
                <Chit ch={ch} w={100} rot={((i * 37) % 9) - 4} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* sign-off strip */}
      <div className="ld-signoff">
        <div className="ld-signoff-track">
          {[0, 1].map((k) => (
            <div key={k} className="ld-signoff-set" aria-hidden={k === 1}>
              {[...SIGNOFF, ...SIGNOFF].map((t, i) => <span key={i}><b>{t}</b><i>✦</i></span>)}
            </div>
          ))}
        </div>
      </div>

      {/* closing RSVP, under the strip, in case they missed the yoga mat */}
      <div className="ld-final">
        {XMAS && <Garland />}
        <p className="ld-details-eyebrow">27 dec · 7 am · bar bank juhu</p>
        <h3 className="ld-details-title ld-title-mix">see you on <em>sunday</em></h3>
        <a className="ld-final-btn" href={RSVP_URL} target="_blank" rel="noreferrer">RSVP</a>
      </div>

      {toast && <div className="ld-toast">{toast}</div>}
    </section>
  )
}

const SIGNOFF = ['SEE YOU AT SUNRISE', 'RISE & RESET', 'SNOOZE NO MORE', 'COLD PLUNGE, WARM HEART', 'GOOD MORNINGS ONLY', 'SWEAT · STRETCH · SMOOTHIE', 'SUNDAYS ARE FOR US', 'SHOW UP FOR YOU']

function TicketScene({ name, onCue, onUnroll }) {
  return (
    <div className="ld-ticket-scene">
      {/* screen 1 · the ticket */}
      <div className="ld-ticket-screen">
        <div className="ld-glow-bg">
          <i className="ld-glow ld-glow-blue" />
          <i className="ld-glow ld-glow-sun" />
          <i className="ld-glow ld-glow-side" />
          <i className="ld-glow ld-glow-low" />
          <i className="ld-glow ld-glow-corner" />
          <i className="ld-glow ld-glow-left" />
          <i className="ld-glow-grain" />
          <i className="ld-screen-fade" />
        </div>
        {XMAS && <Garland />}

        <p className="ld-print-label">printing your ticket</p>
        <i className="ld-slot" />
        <div className="ld-print">
          <Ticket />
        </div>

        <div className="ld-ticket-copy">
          <div className="ld-lockup">
            <img src="/assets/sunday-club-logo-white.png" alt="The Sunday Club" draggable="false" />
            <span aria-hidden="true">×</span>
            <img className="ld-lockup-bb" src="/assets/bar-bank-logo-white.png" alt="Bar Bank" draggable="false" />
          </div>
          <p className="ld-name">{name}, you found it</p>
          <h2 className="ld-ticket-title">your ticket to<br /><em>the sunday club</em></h2>
        </div>

        {/* right under the ticket: the brand logos sliding past, then the scroll cue */}
        <div className="ld-below">
          <div className="ld-brands">
            <div className="ld-brands-strip">
              <div className={`ld-brands-track${BRANDS_SLIDE ? '' : ' is-still'}`}>
                {(BRANDS_SLIDE ? [0, 1] : [0]).map((k) => (
                  <div key={k} className="ld-brands-set" aria-hidden={k === 1}>
                    {BRANDS.map((b) => <span key={b.name} className="ld-brand"><img src={b.src} alt={k ? '' : b.name} style={{ '--h': `${b.h}px` }} draggable="false" /></span>)}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <button type="button" className="ld-scroll-cue" onClick={onCue}>
            <span>scroll for the details</span>
            <svg width="14" height="22" viewBox="0 0 14 22"><path d="M7 1 V19 M1 13 L7 19 L13 13" /></svg>
          </button>
        </div>
      </div>

      {/* screen 2 · the details, three race bibs pinned up */}
      <section className="ld-details">
        <div className="ld-details-head">
          <p className="ld-details-eyebrow">the details</p>
          <h3 className="ld-details-title ld-title-mix">see you <em>there</em></h3>
        </div>
        {BIBS.map((b) => <Bib key={b.title} b={b} />)}
      </section>

      {/* screen 3 · RSVP */}
      <YogaMat onUnroll={onUnroll} />

      {/* screen 4 · activation centres + wellness wall */}
      <ActivationCentres />
    </div>
  )
}

// Two rolling waves that sweep down the screen: a darker outer wave leading, a lighter inner wave behind it.
// Each path repeats every 390 units and is drawn twice as wide, so sliding it by half loops seamlessly.
const wavePath = (base, amp, len, phase) => {
  let d = `M0 -40 L0 ${(base + amp * Math.sin(phase)).toFixed(1)} `
  for (let x = 6; x <= 780; x += 6) d += `L${x} ${(base + amp * Math.sin((x / len) * Math.PI * 2 + phase)).toFixed(1)} `
  return d + 'L780 -40 Z' // starts well above the top, so no hairline shows where it meets the blue
}
const WAVE_OUTER = wavePath(72, 10, 130, 0) // darker, leading wave
const WAVE_INNER = wavePath(46, 9, 195, 1.8) // lighter wave just behind it
const WAVE_BODY = wavePath(20, 7, 260, 3.4) // the blue that follows

function Wash() {
  return (
    <div className="ld-wash" aria-hidden="true">
      <div className="ld-wash-sheet" />
      <div className="ld-wave ld-wave-outer"><svg viewBox="0 0 780 90" preserveAspectRatio="none"><path d={WAVE_OUTER} /></svg></div>
      <div className="ld-wave ld-wave-inner"><svg viewBox="0 0 780 90" preserveAspectRatio="none"><path d={WAVE_INNER} /></svg></div>
      <div className="ld-wave ld-wave-body"><svg viewBox="0 0 780 90" preserveAspectRatio="none"><path d={WAVE_BODY} /></svg></div>
    </div>
  )
}

function Splash() {
  return (
    <svg className="ld-splash-svg" viewBox="-220 -270 440 300">
      <g className="ld-crown">
        <path className="ld-crown-back" d={CROWN.back} />
        <path className="ld-crown-inside" d={CROWN.inside} />
        <path className="ld-crown-wall" d={CROWN.wall} />
        <g className="ld-crown-lines" filter="url(#ld-glow)">
          <path d={CROWN.wallL} />
          <path d={CROWN.wallR} />
          <path d={CROWN.front} />
        </g>
        {CROWN.flows.map((d, i) => <path key={i} className="ld-crown-flow" d={d} />)}
      </g>
      <g className="ld-tip-beads">
        {CROWN.beads.map(([x, y, r], i) => <circle key={i} className="ld-bead-svg" cx={x.toFixed(1)} cy={y.toFixed(1)} r={r.toFixed(1)} />)}
      </g>
      <g className="ld-jet">
        <path className="ld-bead-svg" d="M-8 -6 C-6 -60 -4 -120 -2.5 -150 C-1 -155 1 -155 2.5 -150 C4 -120 6 -60 8 -6 Z" />
        <ellipse className="ld-bead-svg ld-jet-drop" cx="0" cy="-170" rx="8" ry="10" />
        <ellipse className="ld-bead-svg ld-jet-drop" cx="0" cy="-196" rx="5" ry="6" />
      </g>
    </svg>
  )
}

// Cylindrical cold-plunge tub (viewBox 0 0 240 240, rim centre 120,42) with its splash.
function Tub() {
  return (
    <svg className="ld-tub-svg" viewBox="0 0 240 240">
      <ellipse className="ld-tub-fade" cx="120" cy="228" rx="92" ry="9" fill="rgba(30,70,120,.12)" />
      <path className="ld-tub-fade" d="M34 42 L34 200 A86 18 0 0 0 206 200 L206 42" fill="rgba(255,255,255,.1)" />
      <g className="ld-tub-lines" filter="url(#ld-glow)">
        <path className="ld-draw" pathLength="1" d="M34 42 L34 200 A86 18 0 0 0 206 200 L206 42" />
        <ellipse className="ld-rim" cx="120" cy="42" rx="86" ry="18" />
        <path className="ld-draw" pathLength="1" d="M34 96 A86 18 0 0 0 206 96" strokeWidth="1.5" opacity=".75" />
        <path className="ld-draw" pathLength="1" d="M34 160 A86 18 0 0 0 206 160" strokeWidth="1.5" opacity=".75" />
      </g>
      <g className="ld-tub-fade">
        <line x1="52" y1="66" x2="52" y2="196" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".35" />
        <line x1="62" y1="74" x2="62" y2="140" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" opacity=".3" />
      </g>
      <ellipse className="ld-water" cx="120" cy="48" rx="78" ry="14" />
      <g className="ld-ice">
        <rect x="68" y="40" width="18" height="14" rx="3.5" transform="rotate(-12 77 47)" />
        <rect x="100" y="44" width="20" height="14" rx="3.5" transform="rotate(8 110 51)" />
        <rect x="134" y="38" width="17" height="13" rx="3.5" transform="rotate(20 142 44)" />
        <rect x="158" y="45" width="15" height="12" rx="3" transform="rotate(-6 165 51)" />
      </g>

      {/* ripples that spread across the water when the figure goes in */}
      <ellipse className="ld-ripple" cx="120" cy="48" rx="78" ry="14" />
      <ellipse className="ld-ripple" cx="120" cy="48" rx="78" ry="14" />
      <ellipse className="ld-ripple" cx="120" cy="48" rx="78" ry="14" />
    </svg>
  )
}

// Glowing stick figure with two poses: standing, and arms up when lifted.
function Figure() {
  return (
    <svg className="ld-figure-svg" viewBox="0 0 60 110">
      <circle className="ld-fig-head" cx="30" cy="14" r="9" />
      <line className="ld-fig-line" x1="30" y1="28" x2="30" y2="66" />
      <g className="ld-pose-down">
        <polyline className="ld-fig-line" points="30,36 16,56 14,62" />
        <polyline className="ld-fig-line" points="30,36 44,56 46,62" />
        <polyline className="ld-fig-line" points="30,66 20,104" />
        <polyline className="ld-fig-line" points="30,66 40,104" />
      </g>
      <g className="ld-pose-up">
        <polyline className="ld-fig-line" points="30,36 14,22 10,12" />
        <polyline className="ld-fig-line" points="30,36 46,22 50,12" />
        <polyline className="ld-fig-line" points="30,66 18,96 12,104" />
        <polyline className="ld-fig-line" points="30,66 42,96 48,104" />
      </g>
    </svg>
  )
}

// Sunrise loader → alarm → ice tub.
// 1. The sun rises, rays spread, seven runners light up one by one.
// 2. The sun flies diagonally into the toggle and becomes its knob; the alarm rings.
// 3. Slide the sun to snooze.
// 4. The clock turns into an ice tub. Drag the figure into it: splash, drops
//    trickle down, background turns plain blue. Then onDone() is called (if given).
// The guest's name is kept for this visit only: the same link goes to many creators,
// so nothing is saved. (Also clears the name older versions stored on this device.)
try { localStorage.removeItem('sunday-club-name') } catch { /* private mode */ }

// ---------- sound: background song, alarm chime, splash ----------
// The song is a plain <audio> element: the slider sets its volume and the button mutes it.
// The alarm chime and the splash are made with Web Audio, which browsers only allow after the
// first tap, so that part switches on with the first touch / click / key press on the page.
// (while developing, a hot reload would leave the old song playing with nothing controlling it — stop it first)
if (typeof window !== 'undefined' && window.__scSound) { window.__scSound.stop(); window.__scSound = null }
const allAlarms = () => (window.__scAlarms = window.__scAlarms || new Set())
const silenceAlarms = () => allAlarms().forEach((a) => { a.pause(); a.currentTime = 0 })

// alarm sounds, made in code. Each one schedules a single ring starting at time t0; `every` is how often it repeats (s).
const ALARMS = {
  // a wind-up alarm clock: the hammer rattles against ONE metal bell — a clangy, buzzing "BRRRRRING"
  bell: {
    every: 2.2,
    ring(ctx, out, t0) {
      const F = 1040 // the bell's pitch
      const PARTIALS = [[1, 0.09, 0.5], [1.012, 0.07, 0.5], [2.32, 0.05, 0.3], [4.25, 0.025, 0.16], [6.63, 0.012, 0.08]] // metal bell overtones (not musical, so it clangs)
      const N = 40, GAP = 0.04 // ~1.6s of hammering
      const rattle = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.02), ctx.sampleRate)
      const rd = rattle.getChannelData(0)
      for (let i = 0; i < rd.length; i++) rd[i] = (Math.random() * 2 - 1) * Math.exp(-i / (rd.length / 4))
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1800; bp.Q.value = 1.2; bp.connect(out)
      for (let i = 0; i < N; i++) {
        const t = t0 + i * GAP
        const lvl = Math.min(1, (i + 2) / 6) * (i > N - 5 ? (N - i) / 5 : 1)
        PARTIALS.forEach(([m, v, d]) => {
          const o = ctx.createOscillator(), g = ctx.createGain()
          o.frequency.value = F * m
          g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * lvl, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0005, t + d)
          o.connect(g).connect(out); o.start(t); o.stop(t + d + 0.02)
        })
        const n = ctx.createBufferSource(), ng = ctx.createGain()
        n.buffer = rattle; ng.gain.value = 0.25 * lvl
        n.connect(ng).connect(bp); n.start(t)
      }
    },
  },
  // a bedside digital alarm: beep-beep-beep-beep, pause, repeat (soft, rounded tone)
  digital: {
    every: 1.1,
    ring(ctx, out, t0) {
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; lp.connect(out)
      for (let i = 0; i < 4; i++) {
        const t = t0 + i * 0.12
        const o = ctx.createOscillator(), g = ctx.createGain()
        o.type = 'square'; o.frequency.value = 1050
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.08, t + 0.006); g.gain.setValueAtTime(0.08, t + 0.07); g.gain.linearRampToValueAtTime(0, t + 0.08)
        o.connect(g).connect(lp); o.start(t); o.stop(t + 0.09)
      }
    },
  },
  // a modern phone-style alarm: a quick, bright three-note "ding-ding-DING" that repeats
  sunrise: {
    every: 1.0,
    ring(ctx, out, t0) {
      ;[[784, 0], [988, 0.13], [1175, 0.26], [1175, 0.39]].forEach(([f, dt], i) => {
        const t = t0 + dt
        ;[[1, 0.14, 0.32], [2, 0.03, 0.12], [3, 0.012, 0.06]].forEach(([m, v, d]) => {
          const o = ctx.createOscillator(), g = ctx.createGain()
          o.type = 'triangle'; o.frequency.value = f * m
          g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * (i === 3 ? 0.6 : 1), t + 0.005); g.gain.exponentialRampToValueAtTime(0.0005, t + d)
          o.connect(g).connect(out); o.start(t); o.stop(t + d + 0.02)
        })
      })
    },
  },
  // an old school-bell / fire-alarm style ringer: one low bell hammered fast and steady, "RRRRRRING"
  schoolbell: {
    every: 2.4,
    ring(ctx, out, t0) {
      const F = 620
      const P = [[1, 0.12, 0.35], [1.007, 0.09, 0.35], [2.6, 0.04, 0.2], [4.9, 0.018, 0.1]]
      const N = 34, GAP = 0.05
      for (let i = 0; i < N; i++) {
        const t = t0 + i * GAP, lvl = Math.min(1, (i + 2) / 5) * (i > N - 4 ? (N - i) / 4 : 1)
        P.forEach(([m, v, d]) => {
          const o = ctx.createOscillator(), g = ctx.createGain()
          o.frequency.value = F * m
          g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * lvl, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0005, t + d)
          o.connect(g).connect(out); o.start(t); o.stop(t + d + 0.02)
        })
      }
    },
  },
  // a cartoon buzzer alarm: "BZZT! BZZT! BZZT!"
  buzzer: {
    every: 1.3,
    ring(ctx, out, t0) {
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1500; lp.connect(out)
      for (let i = 0; i < 3; i++) {
        const t = t0 + i * 0.26
        const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain()
        o.type = 'sawtooth'; o.frequency.value = 220; o2.type = 'square'; o2.frequency.value = 223
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.09, t + 0.01); g.gain.setValueAtTime(0.09, t + 0.17); g.gain.linearRampToValueAtTime(0, t + 0.19)
        o.connect(g); o2.connect(g); g.connect(lp); o.start(t); o2.start(t); o.stop(t + 0.2); o2.stop(t + 0.2)
      }
    },
  },
}
const ALARM_FILE = '/audio/alarm.mp3' // your own alarm sound, used when ALARM_STYLE is 'file'
const ALARM_STYLE = 'file' // 'file' = the sound file above, or a built-in one: 'bell' (wind-up clock), 'digital' (bedside beeps), 'sunrise' (phone-style ding-ding-ding), 'schoolbell' (low steady ringer), 'buzzer' (cartoon BZZT)

const MUSIC_URL = '/audio/theme.mp3'
const DUCK_ALARM = 0.35 // song level while the alarm rings (share of the slider volume)
const DUCK_SPLASH = 0.45 // song level during the splash
const sound = {
  music: null, alarm: null, ctx: null, fx: null, musicGain: null, alarmGain: null, alarmTimer: 0, duckTween: null, stopped: false, ringing: false,
  volume: 0.7, muted: false, duck: 1,
  // the song: start it as soon as the page opens; if the browser blocks that, start on the first tap
  start() {
    if (!this.music) {
      this.music = new Audio(MUSIC_URL)
      this.music.loop = true // keeps looping for as long as they're on the site
      this.music.preload = 'auto'
      this.music.setAttribute('playsinline', '')
      if (ALARM_STYLE === 'file') {
        this.alarm = new Audio(ALARM_FILE)
        allAlarms().add(this.alarm)
        this.alarm.loop = true // rings until they snooze
        this.alarm.preload = 'auto'
        this.alarm.setAttribute('playsinline', '')
      }
      this.applyLevel()
      window.__scSound = this
      let primed = false
      const kick = () => {
        this.unlockFx()
        this.play()
        // phones only let a sound play later if it was started once during a tap: start the alarm silently and stop it
        if (this.alarm && !primed) {
          primed = true
          this.alarm.muted = true
          this.alarm.play().then(() => { if (!this.ringing) { this.alarm.pause(); this.alarm.currentTime = 0 } this.alarm.muted = this.muted }).catch(() => { primed = false; this.alarm.muted = this.muted })
        }
        if (!this.music.paused && this.ctx?.state === 'running') ['pointerdown', 'touchend', 'keydown'].forEach((ev) => window.removeEventListener(ev, kick, true))
      }
      ;['pointerdown', 'touchend', 'keydown'].forEach((ev) => window.addEventListener(ev, kick, true))
      // pause when they leave the tab / lock the phone, carry on when they come back
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) this.music.pause()
        else { this.ctx?.resume().catch(() => {}); this.play() }
      })
    }
    this.play()
  },
  play() { if (this.music && this.music.paused && !document.hidden) this.music.play().catch(() => {}) },
  // the song's real volume = slider × duck (lowered under the alarm / splash), or silent when muted
  applyLevel() {
    if (!this.music) return
    const level = Math.max(0, Math.min(1, this.volume * this.duck))
    this.music.muted = this.muted
    if (this.musicGain) this.musicGain.gain.value = this.muted ? 0 : level // iPhone: volume through Web Audio
    else this.music.volume = level
    if (this.alarm) { this.alarm.muted = this.muted; if (this.alarmGain) this.alarmGain.gain.value = this.muted ? 0 : this.volume; else this.alarm.volume = this.volume }
    if (this.fx) this.fx.gain.value = this.muted ? 0 : this.volume
  },
  setVolume(v) { this.volume = v; this.applyLevel() },
  canSetVolume() {
    const a = new Audio()
    a.volume = 0.5
    return a.volume === 0.5 // false on iPhone/iPad
  },
  setMuted(m) { this.muted = m; this.applyLevel() },
  duckTo(level, secs) {
    this.duckTween?.kill()
    this.duckTween = gsap.to(this, { duck: level, duration: secs, ease: 'sine.inOut', onUpdate: () => this.applyLevel() })
  },
  // Web Audio for the effects, created on the first tap
  unlockFx() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext
      if (!AC) return
      this.ctx = new AC()
      this.fx = this.ctx.createGain()
      this.fx.connect(this.ctx.destination)
      this.applyLevel()
    }
    if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {})
  },
  // the alarm (style picked with ALARM_STYLE above); the song dips underneath
  alarmOn() {
    if (this.stopped || this.ringing) return
    this.unlockFx()
    if (!this.ctx && !this.alarm) return
    this.ringing = true
    this.duckTo(DUCK_ALARM, 0.4)
    if (this.alarm) {
      silenceAlarms()
      this.alarm.currentTime = 0
      this.alarm.play().then(() => { if (!this.ringing) silenceAlarms() }).catch(() => {}) // if snooze beat the play, stay quiet
      return
    }
    const A = ALARMS[ALARM_STYLE] || ALARMS.bell
    const ring = () => A.ring(this.ctx, this.fx, this.ctx.currentTime + 0.02)
    ring()
    this.alarmTimer = setInterval(ring, A.every * 1000)
  },
  alarmOff() {
    this.ringing = false
    silenceAlarms() // stop the alarm file straight away (every copy of it)
    clearInterval(this.alarmTimer)
    this.alarmTimer = 0
    this.duckTo(1, 1.2)
  },
  // the splash: a whoosh of water, a low plunge, then a few droplets; the song dips for a moment
  splash() {
    this.unlockFx()
    if (!this.ctx) return
    this.duckTo(DUCK_SPLASH, 0.15)
    gsap.delayedCall(1.3, () => this.duckTo(1, 1.2))
    const ctx = this.ctx, t = ctx.currentTime + 0.01
    const len = Math.floor(ctx.sampleRate * 1.2)
    const buf = ctx.createBuffer(1, len, ctx.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1
    const noise = ctx.createBufferSource(); noise.buffer = buf
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.7
    bp.frequency.setValueAtTime(2600, t); bp.frequency.exponentialRampToValueAtTime(380, t + 0.9)
    const ng = ctx.createGain()
    ng.gain.setValueAtTime(0, t); ng.gain.linearRampToValueAtTime(0.8, t + 0.015); ng.gain.exponentialRampToValueAtTime(0.001, t + 1.1)
    noise.connect(bp).connect(ng).connect(this.fx)
    noise.start(t); noise.stop(t + 1.2)
    const thump = ctx.createOscillator(), tg = ctx.createGain()
    thump.frequency.setValueAtTime(140, t); thump.frequency.exponentialRampToValueAtTime(45, t + 0.25)
    tg.gain.setValueAtTime(0.5, t); tg.gain.exponentialRampToValueAtTime(0.001, t + 0.3)
    thump.connect(tg).connect(this.fx); thump.start(t); thump.stop(t + 0.32)
    for (let i = 0; i < 7; i++) {
      const dt = t + 0.18 + Math.random() * 0.75, f = 700 + Math.random() * 900
      const o = ctx.createOscillator(), g = ctx.createGain()
      o.type = 'sine'
      o.frequency.setValueAtTime(f, dt); o.frequency.exponentialRampToValueAtTime(f * 1.9, dt + 0.06)
      g.gain.setValueAtTime(0, dt); g.gain.linearRampToValueAtTime(0.08, dt + 0.005); g.gain.exponentialRampToValueAtTime(0.001, dt + 0.09)
      o.connect(g).connect(this.fx); o.start(dt); o.stop(dt + 0.1)
    }
  },
  stop() {
    this.stopped = true
    this.ringing = false
    silenceAlarms()
    clearInterval(this.alarmTimer)
    this.duckTween?.kill()
    this.music?.pause()
    this.alarm?.pause()
    this.ctx?.close().catch(() => {})
  },
}

export default function Loader({ onDone }) {
  const root = useRef(null)
  const introTl = useRef(null)
  const [name, setName] = useState('')
  const [draft, setDraft] = useState('')
  const ringTl = useRef(null)
  const onDoneRef = useRef(onDone)
  const drag = useRef({ active: false, startX: 0, x: 0, max: 0 })
  const [ready, setReady] = useState(false)
  const [snoozed, setSnoozed] = useState(false)
  const [tubStep, setTubStep] = useState(0) // 0 hidden · 1 tap · 2 pick up · 3 dunk
  const fig = useRef({ active: false, sx: 0, sy: 0, x: 0, y: 0, over: false, done: false })
  const bibObserver = useRef(null)

  onDoneRef.current = onDone

  useLayoutEffect(() => {
    const ctx = gsap.context((self) => {
      const runners = gsap.utils.toArray('.ld-runner')
      const step = 0.25 // faster sunrise: a runner lights every 0.25s
      const start = 0.6
      const end = start + step * (RUNNERS - 1)
      const t2 = end + 1.6 // when the sun leaves the horizon (right after the name is in)

      gsap.set('.ld-sun', { yPercent: 100 })
      gsap.set('.ld-clock-body', { svgOrigin: '125 240' }) // pivot between the feet — set once, never changed

      const tl = gsap.timeline({ defaults: { ease: 'power2.out' } })

      // ---- 1 · sunrise loader ----
      tl.from('.ld-title', { opacity: 0, y: 14, filter: 'blur(8px)', duration: 1.4 }, 0.15)
        .from('.ld-runners', { opacity: 0, duration: 0.8 }, 0.5)
        .to('.ld-sun', { yPercent: 28, duration: end + 0.6, ease: 'power1.inOut' }, 0.2)
        .to('.ld-haze', { opacity: 1, duration: end, ease: 'power1.in' }, 0.4)
        .to('.ld-rays', { opacity: 1, duration: end - 0.4, ease: 'power1.in' }, 0.6)
        .to('.ld-reflection', { opacity: 1, duration: end - 0.6 }, 0.7)
        .to('.ld-horizon', { opacity: 0.9, duration: end }, 0.4)

      runners.forEach((el, i) => {
        tl.add(() => el.classList.add('is-lit'), start + i * step)
      })

      // ---- 1b · ask for their name, and wait ----
      // the wake-up line steps aside and the name box takes its place
      tl.to('.ld-copy', { opacity: 0, y: -8, filter: 'blur(4px)', duration: 0.45, ease: 'power1.in' }, end + 0.25)
        .fromTo('.ld-ask', { opacity: 0, y: 12, visibility: 'hidden' }, { opacity: 1, y: 0, visibility: 'visible', duration: 0.7 }, end + 0.55)
        .fromTo('.ld-garland-intro', { opacity: 0, y: -24 }, { opacity: 1, y: 0, duration: 0.9, ease: 'power2.out' }, end + 0.45)
        .add(() => { if (window.matchMedia('(pointer: fine)').matches) root.current.querySelector('.ld-ask-input')?.focus() }, end + 0.9)
        .addPause(end + 1.2)
        .to('.ld-ask', { opacity: 0, y: -8, filter: 'blur(4px)', duration: 0.5, ease: 'power2.in' }, end + 1.2)
      introTl.current = tl

      // ---- 2 · the sun flies into the toggle ----
      tl.to('.ld-copy, .ld-runners', { opacity: 0, filter: 'blur(4px)', duration: 0.7, ease: 'power2.in' }, t2)
        .to('.ld-horizon, .ld-reflection, .ld-rays, .ld-haze', { opacity: 0, duration: 1.2, ease: 'power1.inOut' }, t2)
        .add(() => self.add(() => flySun(1.6)), t2 + 0.2)
        .to('.ld-toggle', { opacity: 1, duration: 0.9, ease: 'power1.out' }, t2 + 0.7)
        .set('.ld-knob', { opacity: 1 }, t2 + 1.8)
        .set('.ld-sun', { opacity: 0 }, t2 + 1.85)
        .fromTo('.ld-clock', { opacity: 0, scale: 0.9, y: 12 }, { opacity: 1, scale: 1, y: 0, duration: 1 }, t2 + 1.6)
        .to('.ld-alarm-copy', { opacity: 1, duration: 0.9 }, t2 + 1.9)
        .add(() => self.add(startRinging), t2 + 2.3)
        .add(() => setReady(true), t2 + 2)

      // Diagonal flight: measure where the knob sits and send the sun there,
      // shrinking on the way. x and y use different eases so the path curves slightly.
      function flySun(duration) {
        const sun = root.current.querySelector('.ld-sun')
        const knob = root.current.querySelector('.ld-knob')
        const a = sun.getBoundingClientRect()
        const b = knob.getBoundingClientRect()
        const dx = b.left + b.width / 2 - (a.left + a.width / 2)
        const dy = b.top + b.height / 2 - (a.top + a.height / 2)
        gsap.to(sun, { x: `+=${dx}`, duration, ease: 'power1.inOut' })
        gsap.to(sun, { y: `+=${dy}`, duration, ease: 'power2.inOut' })
        gsap.to(sun, { scale: b.width / a.width, duration, ease: 'power2.inOut' })
      }

      function startRinging() {
        sound.alarmOn()
        ringTl.current = gsap.timeline()
          .fromTo('.ld-clock-body', { rotation: -5 }, { rotation: 5, duration: 0.16, yoyo: true, repeat: -1, ease: 'sine.inOut' }, 0)
          .fromTo('.ld-arcs', { opacity: 0.25 }, { opacity: 1, duration: 0.32, yoyo: true, repeat: -1, ease: 'sine.inOut' }, 0)
      }
    }, root)

    return () => { ctx.revert(); bibObserver.current?.disconnect() }
  }, [])

  // ---- 3 · slide to snooze ----
  const els = () => {
    const q = (s) => root.current.querySelector(s)
    return { track: q('.ld-toggle'), knob: q('.ld-knob'), fill: q('.ld-fill'), text: q('.ld-toggle-text'), arcs: q('.ld-arcs-wrap') }
  }

  const paint = (x) => {
    const { knob, fill, text, arcs } = els()
    const p = drag.current.max ? x / drag.current.max : 0
    gsap.set(knob, { x })
    fill.style.width = x > 0 ? `${x + knob.offsetWidth + 12}px` : '0px'
    text.style.opacity = Math.max(0, 1 - p * 1.6)
    arcs.style.opacity = 1 - p
    ringTl.current?.timeScale(1 - p * 0.7)
  }

  const onPointerDown = (e) => {
    if (!ready || snoozed) return
    const { track, knob } = els()
    drag.current.max = track.clientWidth - knob.offsetWidth - 12
    drag.current.active = true
    drag.current.startX = e.clientX - drag.current.x
    knob.setPointerCapture(e.pointerId)
  }

  const onPointerMove = (e) => {
    if (!drag.current.active) return
    const x = Math.min(Math.max(e.clientX - drag.current.startX, 0), drag.current.max)
    drag.current.x = x
    paint(x)
  }

  const onPointerUp = () => {
    if (!drag.current.active) return
    drag.current.active = false
    if (drag.current.x >= drag.current.max * 0.85) return snooze()
    const proxy = { x: drag.current.x }
    gsap.to(proxy, { x: 0, duration: 0.5, ease: 'back.out(2)', onUpdate: () => { drag.current.x = proxy.x; paint(proxy.x) } })
  }

  const onKeyDown = (e) => {
    if (['Enter', ' ', 'ArrowRight'].includes(e.key)) { e.preventDefault(); if (ready && !snoozed) snooze() }
  }

  function snooze() {
    const { track, knob } = els()
    drag.current.max = track.clientWidth - knob.offsetWidth - 12
    const proxy = { x: drag.current.x }
    gsap.to(proxy, { x: drag.current.max, duration: 0.2, ease: 'power2.out', onUpdate: () => paint(proxy.x) })
    navigator.vibrate?.(40)

    ringTl.current?.kill()
    ringTl.current = null // so the drag code can't wake the killed ringing back up
    sound.alarmOff()
    const q = gsap.utils.selector(root)
    gsap.to(q('.ld-clock-body'), { rotation: 0, duration: 0.9, ease: 'elastic.out(1, 0.35)' })
    gsap.to(q('.ld-arcs-wrap'), { opacity: 0, duration: 0.2 })
    gsap.to(q('.ld-zzz span'), { opacity: 1, y: -34, x: (i) => i * 8, duration: 0.5, stagger: 0.1, ease: 'power1.out', delay: 0.05 })
    gsap.to(q('.ld-zzz span'), { opacity: 0, duration: 0.3, stagger: 0.1, delay: 0.55 })
    setSnoozed(true)

    gsap.delayedCall(1, toTub) // quick zzz, then straight on to the ice tub
  }

  // ---- 4 · clock → ice tub ----
  function toTub() {
    sound.alarmOff() // make sure the alarm is off once we leave the clock
    const q = gsap.utils.selector(root)
    const face = q('.ld-clock-face')[0].getBoundingClientRect()
    const tub = q('.ld-tub-svg')[0].getBoundingClientRect()
    const rimX = tub.left + tub.width / 2
    const rimY = tub.top + (42 / 240) * tub.height
    const dx = rimX - (face.left + face.width / 2)
    const dy = rimY - (face.top + face.height / 2)
    const s = ((172 / 240) * tub.width) / face.width // clock face width → rim width

    gsap.set(q('.ld-tub-scene'), { visibility: 'visible' })
    gsap.to(q('.ld-garland-intro'), { opacity: 0, y: -24, duration: 0.5, ease: 'power2.in' }) // garland comes down for the ice bucket
    gsap.timeline({ defaults: { ease: 'power2.inOut' } }).timeScale(1.5) // whole clock → tub change plays 1.5× faster
      .to(q('.ld-toggle, .ld-alarm-copy, .ld-sun'), { opacity: 0, duration: 0.6 }, 0)
      .to(q('.ld-bells'), { opacity: 0, y: 14, duration: 0.5 }, 0)
      .to(q('.ld-clock-hands, .ld-clock-label, .ld-clock-pin'), { opacity: 0, duration: 0.4 }, 0)
      // the round face flattens into the rim while sliding onto the tub
      .to(q('.ld-clock'), { x: `+=${dx}`, y: `+=${dy}`, scaleX: s, scaleY: s * 0.22, transformOrigin: '50% 56.3%', duration: 1.1 }, 0.3)
      .to(q('.ld-clock'), { opacity: 0, duration: 0.35 }, 1.15)
      // the flattened clock face hands over to the tub rim, then the walls draw down from it
      .to(q('.ld-rim'), { opacity: 1, duration: 0.35 }, 1.1)
      .to(q('.ld-draw'), { strokeDashoffset: 0, duration: 1, stagger: 0.12, ease: 'power1.inOut' }, 1.2)
      .to(q('.ld-tub-fade, .ld-water'), { opacity: 1, duration: 0.7 }, 1.6)
      .fromTo(q('.ld-ice rect'), { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: 'back.out(2.5)' }, 1.9)
      .to(q('.ld-tub-copy'), { opacity: 1, duration: 0.8, ease: 'power1.out' }, 1.8)
      .fromTo(q('.ld-figure'), { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.7, ease: 'back.out(1.8)' }, 2.2)
      .to(q('.ld-steps'), { opacity: 1, duration: 0.7 }, 2.4)
      .add(() => setTubStep(1), 2.4)
  }

  // ---- 5 · pick the figure up and dunk it ----
  const figParts = () => {
    const q = (s) => root.current.querySelector(s)
    return { el: q('.ld-figure'), tub: q('.ld-tub-svg'), water: q('.ld-water') }
  }

  const isOverTub = () => {
    const { el, tub } = figParts()
    const f = el.getBoundingClientRect()
    const t = tub.getBoundingClientRect()
    const fx = f.left + f.width / 2
    const fBottom = f.bottom
    return fx > t.left + t.width * 0.12 && fx < t.right - t.width * 0.12 && fBottom > t.top - 30 && fBottom < t.top + t.height * 0.55
  }

  const onFigDown = (e) => {
    if (tubStep === 0 || fig.current.done) return
    const { el } = figParts()
    fig.current.active = true
    fig.current.sx = e.clientX - fig.current.x
    fig.current.sy = e.clientY - fig.current.y
    el.setPointerCapture(e.pointerId)
    el.classList.add('is-lifted')
    gsap.to(el, { scale: 1.06, duration: 0.25, ease: 'back.out(2)' })
    setTubStep(2)
  }

  const onFigMove = (e) => {
    if (!fig.current.active) return
    const { el, water } = figParts()
    const x = e.clientX - fig.current.sx
    const y = e.clientY - fig.current.sy
    const tilt = gsap.utils.clamp(-18, 18, (x - fig.current.x) * 1.2)
    fig.current.x = x
    fig.current.y = y
    gsap.set(el, { x, y })
    gsap.to(el, { rotation: tilt, duration: 0.3, ease: 'power2.out', overwrite: 'auto' })
    const over = isOverTub()
    if (over !== fig.current.over) {
      fig.current.over = over
      water.classList.toggle('is-target', over)
      setTubStep(over ? 3 : 2)
    }
  }

  const onFigUp = () => {
    if (!fig.current.active) return
    fig.current.active = false
    const { el, water } = figParts()
    if (fig.current.over) return dunk()
    // dropped somewhere else: float back to its spot
    water.classList.remove('is-target')
    const proxy = { x: fig.current.x, y: fig.current.y }
    gsap.to(el, { rotation: 0, scale: 1, duration: 0.4 })
    gsap.to(proxy, {
      x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.6)',
      onUpdate: () => { fig.current.x = proxy.x; fig.current.y = proxy.y; gsap.set(el, { x: proxy.x, y: proxy.y }) },
      onComplete: () => { el.classList.remove('is-lifted'); setTubStep(1) },
    })
  }

  const onFigKey = (e) => {
    if (['Enter', ' '].includes(e.key)) { e.preventDefault(); if (tubStep && !fig.current.done) dunk() }
  }

  function dunk() {
    if (fig.current.done) return
    fig.current.done = true
    setTubStep(3)
    const q = gsap.utils.selector(root)
    const { el, tub } = figParts()
    const R = root.current.getBoundingClientRect()
    const f = el.getBoundingClientRect()
    const t = tub.getBoundingClientRect()
    const shift = R.left + R.width / 2 - (t.left + t.width / 2) // tub glides to the centre so the splash fits
    const rimX = t.left + t.width / 2 + shift
    const rimY = t.top + (42 / 240) * t.height
    const toX = fig.current.x + (rimX - (f.left + f.width / 2))
    const toY = fig.current.y + (rimY - f.bottom) // feet on the water
    el.classList.add('is-lifted')
    gsap.timeline()
      .to(q('.ld-tub-copy, .ld-steps'), { opacity: 0, duration: 0.4 }, 0)
      .to(tub, { x: `+=${shift}`, duration: 0.45, ease: 'power2.inOut' }, 0)
      .to(el, { x: toX, y: toY - 40, rotation: 0, duration: 0.45, ease: 'power2.inOut' }, 0)
      .to(el, { y: toY + 30, scaleY: 0.85, opacity: 0, duration: 0.22, ease: 'power3.in' })
      .add(splash, '-=0.05')
  }

  function splash() {
    navigator.vibrate?.([30, 40, 60])
    sound.splash()
    const q = gsap.utils.selector(root)
    const rnd = gsap.utils.random
    const R = root.current.getBoundingClientRect()
    const t = q('.ld-tub-svg')[0].getBoundingClientRect()
    const ox = t.left + t.width / 2 - R.left
    const oy = t.top + (42 / 240) * t.height - R.top
    const W = R.width
    const H = R.height

    // water surface bounce + ripples (pivots set once)
    gsap.set(q('.ld-water, .ld-ripple'), { svgOrigin: '120 48' })
    gsap.fromTo(q('.ld-water'), { scaleY: 1 }, { scaleY: 1.5, duration: 0.12, yoyo: true, repeat: 3, ease: 'sine.inOut' })
    gsap.fromTo(q('.ld-ripple'), { scale: 0.25, opacity: 0.9 }, { scale: 1.15, opacity: 0, duration: 1.2, stagger: 0.2, ease: 'power2.out' })

    // a normal splash: the crown and jet burst out of the rim, peak, and fall back into the tub
    gsap.set(q('.ld-splash-svg'), { left: ox - 220, top: oy - 270, opacity: 1 })
    gsap.set(q('.ld-crown, .ld-tip-beads'), { svgOrigin: '0 0' })
    gsap.set(q('.ld-jet'), { svgOrigin: '0 -6' })
    const WAVES = 0.55 // the waves start rolling in while the splash falls back
    const SWEEP = 1.3 // top → bottom of the screen
    gsap.set(q('.ld-wash'), { yPercent: -100, visibility: 'visible' })
    gsap.to(q('.ld-wave-outer svg'), { xPercent: -50, duration: 1.6, ease: 'none', repeat: -1 })
    gsap.fromTo(q('.ld-wave-inner svg'), { xPercent: -50 }, { xPercent: 0, duration: 2.2, ease: 'none', repeat: -1 }) // drifts the other way
    gsap.to(q('.ld-wave-body svg'), { xPercent: -50, duration: 3, ease: 'none', repeat: -1 })
    gsap.timeline()
      .fromTo(q('.ld-crown, .ld-tip-beads'), { scaleX: 0.55, scaleY: 0 }, { scaleX: 1.15, scaleY: 1, duration: 0.42, ease: 'power2.out' }, 0)
      .fromTo(q('.ld-jet'), { scaleY: 0 }, { scaleY: 1, duration: 0.4, ease: 'power2.out' }, 0.05)
      .to(q('.ld-crown, .ld-tip-beads'), { scaleX: 1.3, scaleY: 0.15, opacity: 0, duration: 0.5, ease: 'power2.in' }, 0.45)
      .to(q('.ld-jet'), { scaleY: 0, duration: 0.45, ease: 'power2.in' }, 0.45)
      // the waves roll down from the top and cover the screen
      .to(q('.ld-wash'), { yPercent: 0, duration: SWEEP, ease: 'power1.inOut' }, WAVES)
      .set(q('.ld-blue'), { opacity: 1 }, WAVES + SWEEP)
      .set(q('.ld-tub-scene, .ld-splash-svg, .ld-wash'), { opacity: 0 }, WAVES + SWEEP + 0.05)
      .add(() => gsap.killTweensOf(q('.ld-wave svg')), WAVES + SWEEP + 0.1)

    // spray: frosted beads thrown out in arcs, falling back with gravity
    q('.ld-spray').forEach((el, i) => {
      const side = i % 2 ? -1 : 1
      const tx = ox + side * rnd(70, 210)
      const peak = oy - rnd(150, 280)
      const T = rnd(0.8, 1.2)
      gsap.timeline({ delay: rnd(0.05, 0.2) })
        .set(el, { x: ox + side * rnd(10, 60), y: oy - 40, opacity: 1, scale: 0.6 })
        .to(el, { x: tx, scale: 1, duration: T, ease: 'none' }, 0)
        .to(el, { y: peak, duration: T * 0.45, ease: 'power2.out' }, 0)
        .to(el, { y: oy + rnd(60, 260), duration: T * 0.55, ease: 'power2.in' }, T * 0.45)
        .to(el, { opacity: 0, duration: 0.25 }, T - 0.25)
    })

    gsap.delayedCall(WAVES + SWEEP, showTicket)
  }

  // ---- 8 · scroll down to the details: each bib drops in, gets pinned, then sways in the wind ----
  function enableDetails() {
    const scene = root.current.querySelector('.ld-ticket-scene')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    scene.classList.add('is-scrollable')

    bibObserver.current = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        bibObserver.current.unobserve(entry.target)
        const sway = entry.target.querySelector('.ld-bib-sway')
        const pins = entry.target.querySelectorAll('.ld-pin-inner')
        gsap.timeline()
          .fromTo(sway, { y: -40, opacity: 0, rotation: -5 }, { y: 0, opacity: 1, rotation: 0, duration: 0.9, ease: 'back.out(1.6)' })
          .fromTo(pins, { scale: 0 }, { scale: 1, duration: 0.35, stagger: 0.15, ease: 'back.out(3)' }, '-=0.25')
          .add(() => {
            if (reduce) return
            // gentle breeze: a slow, small swing from the pinned top edge
            const d = gsap.utils.random(3.2, 4.2)
            gsap.fromTo(sway, { rotation: -1.2 }, { rotation: 1.2, duration: d, ease: 'sine.inOut', yoyo: true, repeat: -1 })
            gsap.fromTo(sway, { x: -1.5 }, { x: 1.5, duration: d * 0.8, ease: 'sine.inOut', yoyo: true, repeat: -1 })
          })
      })
    }, { root: scene, threshold: 0.08 }) // a bib drops in as soon as a sliver of it shows, so the next one peeks in

    root.current.querySelectorAll('.ld-bib').forEach((el) => bibObserver.current.observe(el))
    onDoneRef.current?.()
  }

  // ---- 9 · tap the mat: the strap pops off and the mat unrolls outwards in BOTH directions ----
  // The single roll splits into two rolls that travel to the left and right edges, getting thinner
  // as they go, revealing the flat mat between them.
  const matDone = useRef(false)
  function unrollMat() {
    if (matDone.current) return
    matDone.current = true
    const q = gsap.utils.selector(root)
    const roll = q('.ld-mat-roll')[0]
    const clip = q('.ld-mat-cliprect')[0]
    const shadow = q('.ld-mat-shadow')[0]
    const W = MAT.w
    const mid = W / 2
    const state = { p: 0 }
    const draw = () => {
      const p = state.p
      const half = p * mid
      const r = MAT_R * Math.sqrt(1 - p) * (1 - 0.3 * Math.min(1, p * 4))
      const turn = (half / MAT_R) * 1.6 // the seam travels round each roll as it turns
      roll.innerHTML = r > 1.5 ? rollMarkup(mid - half, r, -turn) + rollMarkup(mid + half, r, turn) : ''
      clip.setAttribute('x', mid - half)
      clip.setAttribute('width', half * 2)
      shadow.setAttribute('cx', mid)
      shadow.setAttribute('rx', Math.max(50, half + r + 6))
    }
    q('.ld-mat')[0].classList.add('is-open')
    gsap.timeline()
      .to(q('.ld-mat-hint, .ld-mat-ring'), { opacity: 0, duration: 0.3 }, 0)
      .to(q('.ld-mat-strapg'), { y: -18, opacity: 0, duration: 0.4, ease: 'power2.in' }, 0)
      .to(state, { p: 1, duration: 1.5, ease: 'power2.out', onUpdate: draw }, 0.35)
      .fromTo(q('.ld-mat-copy small, .ld-mat-copy p'), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.1 }, 1.45)
      .fromTo(q('.ld-mat-btn'), { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(2.5)' }, 1.8)
      .fromTo(q('.ld-mat-tags'), { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.6 }, 2.1)
  }

  const scrollToDetails = () => {
    const scene = root.current.querySelector('.ld-ticket-scene')
    const details = root.current.querySelector('.ld-details')
    if (scene.classList.contains('is-scrollable')) scene.scrollTo({ top: details.offsetTop - 20, behavior: 'smooth' })
  }

  // ---- 7 · the blue blooms into the gradient while the ticket prints ----
  // Lays out the ticket screen for the current window size: heading, ticket, logo strip and scroll cue
  // share the screen height with even, balanced spacing. Re-run whenever the window is resized.
  function layoutTicket() {
    const q = gsap.utils.selector(root)
    const H = root.current.getBoundingClientRect().height
    const slotTop = Math.round(H * 0.14)
    const print = q('.ld-print')[0]
    print.style.scale = '' // start from the CSS size
    let tScale = parseFloat(getComputedStyle(print).scale) || 1 // the ticket is drawn bigger on laptops
    const copy = q('.ld-ticket-copy')[0]
    const below = q('.ld-below')[0]
    const copyH = copy.offsetHeight
    const brandsH = q('.ld-brands')[0].offsetHeight
    const cueH = q('.ld-scroll-cue')[0].offsetHeight
    // the top and bottom edges get a small fixed margin; the rest of the height goes between the pieces
    // the page runs under the phone's status bar and browser bar (viewport-fit=cover): keep the content clear of them
    const safe = q('.ld-safe')[0]
    const safeT = parseFloat(getComputedStyle(safe).paddingTop) || 0
    const safeB = Math.max(parseFloat(getComputedStyle(safe).paddingBottom) || 0, barBottom())
    const EDGE = Math.round(Math.max(18, H * 0.05)) + (XMAS ? 34 : 0) + safeT // space above the heading (+ room for the garland)
    const EDGE_B = Math.max(EDGE - safeT, 62) + safeB // space below the scroll cue: keeps it clear of the sound control in the corner
    const IN = [1.25, 1.25, 0.8] // heading→ticket, ticket→logos, logos→cue (shares of the spare height)
    tScale = Math.max(1, Math.min(tScale, (H - copyH - brandsH - cueH - EDGE - EDGE_B - 40 * 3) / TH)) // laptops: shrink the ticket if short, keeping ~40px gaps
    print.style.scale = String(tScale)
    const spare = H - EDGE - EDGE_B - (copyH + TH * tScale + brandsH + cueH)
    const unit = Math.min(Math.max(spare, 0) / IN.reduce((a, b) => a + b, 0), 110) // very tall screens: stop the gaps growing past ~110px
    const g = [0, ...IN.map((w) => Math.max(18, unit * w))]
    const used = copyH + TH * tScale + brandsH + cueH + g[1] + g[2] + g[3]
    const top = Math.max(10, Math.round((H - EDGE_B + EDGE - used) / 2)) // centred in the space above the sound control
    copy.style.top = `${top}px`
    const restTop = Math.round(top + copyH + g[1])
    below.style.gap = `${Math.round(g[3])}px`
    gsap.set(below, { top: Math.round(restTop + TH * tScale + g[2]) })
    gsap.set(print, { top: slotTop + 5 })
    return { slotTop, tScale, restTop, landedY: (restTop - slotTop - 5) / tScale }
  }

  // how much of the page sits under the browser's bottom bar (iPhone Safari): the page is drawn full-height underneath it
  const barBottom = () => Math.max(0, Math.round(root.current.getBoundingClientRect().height - window.innerHeight))
  useEffect(() => {
    const set = () => {
      const safe = root.current.querySelector('.ld-safe')
      const b = Math.max(parseFloat(getComputedStyle(safe).paddingBottom) || 0, barBottom())
      root.current.style.setProperty('--ld-bar-b', `${b}px`)
    }
    set()
    window.addEventListener('resize', set)
    window.visualViewport?.addEventListener('resize', set)
    return () => { window.removeEventListener('resize', set); window.visualViewport?.removeEventListener('resize', set) }
  }, [])

  // once the ticket has landed, keep everything in place if the window changes size
  const ticketLanded = useRef(false)
  useEffect(() => {
    let raf = 0
    const onResize = () => {
      if (!ticketLanded.current) return
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const { landedY } = layoutTicket()
        gsap.set(root.current.querySelector('.ld-ticket'), { y: landedY })
      })
    }
    window.addEventListener('resize', onResize)
    return () => { window.removeEventListener('resize', onResize); cancelAnimationFrame(raf) }
  }, [])

  function showTicket() {
    const q = gsap.utils.selector(root)
    const ticket = q('.ld-ticket')[0]
    const { slotTop, tScale, landedY } = layoutTicket()

    gsap.set(q('.ld-ticket-scene'), { visibility: 'visible' })
    gsap.set(q('.ld-slot'), { top: slotTop })
    gsap.set(q('.ld-print-label'), { top: slotTop - 24 })
    gsap.set(ticket, { y: -TH - 4 })

    const tl = gsap.timeline()
      // gradient + slot appear together
      .to(q('.ld-glow-bg'), { opacity: 1, duration: 1.4, ease: 'power1.inOut' }, 0)
      .fromTo(q('.ld-slot, .ld-print-label'), { opacity: 0, scaleX: 0.6 }, { opacity: 1, scaleX: 1, duration: 0.6, ease: 'power2.out' }, 0.2)

    // printing: feeds out in small pushes, like a real printer
    const pushes = 6
    for (let i = 1; i <= pushes; i++) {
      tl.to(ticket, { y: -TH - 4 + ((TH + 4) * i) / pushes, duration: 0.2, ease: 'power1.out' }, 0.75 + (i - 1) * 0.24)
    }
    const printed = 0.75 + pushes * 0.24

    // hang for a beat, tear free, drop into place
    tl.add(() => gsap.set(q('.ld-print'), { clipPath: 'none' }), printed + 0.35)
      .to(ticket, { y: landedY, rotation: -2, duration: 0.75, ease: 'back.out(1.3)', onComplete: () => { ticketLanded.current = true } }, printed + 0.35)
      .to(q('.ld-slot, .ld-print-label'), { opacity: 0, duration: 0.5 }, printed + 0.45)
      .fromTo(q('.ld-ticket-copy'), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' }, printed + 0.8)
      .fromTo(q('.ld-brands'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' }, printed + 0.95)
      .fromTo(q('.ld-scroll-cue'), { opacity: 0 }, { opacity: 1, duration: 0.8 }, printed + 1.25)
      .add(enableDetails, printed + 1.1) // scrolling unlocks as soon as the ticket has landed
  }

  const [muted, setMuted] = useState(false)
  const toggleMute = () => { const m = !muted; setMuted(m); sound.setMuted(m) }
  useEffect(() => { sound.start(); sound.setMuted(muted) }, [sound]) // the song starts with the page (and restarts cleanly after a hot reload while developing)

  const submitName = (e) => {
    e.preventDefault()
    const n = draft.trim().replace(/\s+/g, ' ').slice(0, 20)
    if (!n) return root.current.querySelector('.ld-ask-input')?.focus()
    setName(n)
    root.current.querySelector('.ld-ask-input')?.blur()
    sound.unlockFx(); sound.play() // in case the song was still waiting for a first tap
    introTl.current?.play()
  }

  return (
    <div className="ld" ref={root}>
      {/* sound: the round mute button, bottom-right */}
      <div className="ld-sound">
        <button type="button" className="ld-mute" onClick={toggleMute} aria-label={muted ? 'Turn sound on' : 'Turn sound off'}>
          <svg viewBox="0 0 24 24" width="18" height="18"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />{muted ? <path d="M16 9.5l5 5M21 9.5l-5 5" /> : <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />}</svg>
        </button>
      </div>
      <i className="ld-safe" aria-hidden="true" /> {/* measures the phone's safe areas for the ticket layout */}
      {XMAS && <Snow />}
      <div className="ld-haze" />
      <div className="ld-rays" />
      <div className="ld-sun-clip"><div className="ld-sun">{XMAS && <SantaHat />}</div></div>
      {XMAS && <Garland className="ld-garland-intro" />}
      <div className="ld-reflection" />
      <div className="ld-horizon" />

      <div className="ld-copy">
        <h1 className="ld-title">this is your<br /><em>wake up call</em></h1>
      </div>

      <div className="ld-runners">
        {Array.from({ length: RUNNERS }, (_, i) => <Runner key={i} />)}
      </div>

      {/* name: asked once, remembered on this device */}
      <form className="ld-ask" onSubmit={submitName}>
        <input className="ld-ask-input" type="text" value={draft} onChange={(e) => setDraft(e.target.value)}
          placeholder="your name" maxLength={20} autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="go" aria-label="Your name" />
        <button className="ld-ask-btn" type="submit" disabled={!draft.trim()}>wake me up <span aria-hidden="true">→</span></button>
      </form>

      {/* alarm */}
      <div className="ld-toggle">
        <div className="ld-fill" />
        <span className="ld-toggle-text">{snoozed ? 'snoozed' : 'slide to snooze'}</span>
        <button
          type="button"
          className="ld-knob"
          aria-label="Slide to snooze the alarm"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onKeyDown={onKeyDown}
        >{XMAS && <SantaHat />}</button>
      </div>

      <div className="ld-clock">
        <Clock />
        <div className="ld-zzz" aria-hidden="true"><span>z</span><span>z</span><span>Z</span></div>
      </div>

      <div className="ld-alarm-copy">
        <h2 className="ld-alarm-title">rise and <em>shine</em></h2>
      </div>

      {/* ice tub */}
      <div className="ld-tub-scene">
        <div className="ld-tub-copy">
          <p className="ld-name">your ticket is waiting</p>
          <h2 className="ld-tub-title">find your ticket at<br />the bottom of the<br /><em>ice bucket</em></h2>
        </div>

        <div className="ld-tub-stage">
          <Tub />
          <button
            type="button"
            className="ld-figure"
            aria-label="Pick up the figure and dunk it in the ice tub"
            onPointerDown={onFigDown}
            onPointerMove={onFigMove}
            onPointerUp={onFigUp}
            onPointerCancel={onFigUp}
            onKeyDown={onFigKey}
          >
            <Figure />
            <i className="ld-fig-pool" />
          </button>
        </div>

        <ol className="ld-steps">
          {['tap the<br/>figure', 'pick it<br/>up', 'dunk it in<br/>the tub'].map((t, i) => (
            <li key={i} className={tubStep === i + 1 ? 'is-active' : ''}>
              <b>{i + 1}</b>
              <span dangerouslySetInnerHTML={{ __html: t }} />
            </li>
          ))}
        </ol>
      </div>

      <div className="ld-vignette" />

      {/* after the splash */}
      <Splash />
      <Wash />
      <div className="ld-blue" />
      <TicketScene name={name || 'friend'} onCue={scrollToDetails} onUnroll={unrollMat} />
      <div className="ld-drops" aria-hidden="true">
        {Array.from({ length: SPRAY }, (_, i) => (
          <i key={`s${i}`} className="ld-spray" style={{ '--p': `${6 + ((i * 5) % 9)}px` }} />
        ))}
      </div>
    </div>
  )
}
