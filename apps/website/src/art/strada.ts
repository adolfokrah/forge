// The Strada shop's pictures: its sneaker in each colourway, on a set of its own.
// Keyed by the photo file names the shop's content already uses.

import { sneaker, type SneakerColours } from './sneaker'
import { glow, picture, vgrad } from './svg'

const DROP = `<filter id="drop" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="18" stdDeviation="14" flood-color="#000" flood-opacity=".35"/></filter>`

const COURT: SneakerColours = { upper: ['#ffffff', '#e4e1dc'], accent: '#8a9096', sole: '#f4f2ee', dark: '#34383c' }
const ROAD: SneakerColours = { upper: ['#3d3a37', '#1e1c1b'], accent: '#e9e2d6', sole: '#f2eee7', dark: '#121110' }
const CANVAS: SneakerColours = { upper: ['#83804f', '#5c5a3a'], accent: '#eadcbf', sole: '#efe6d3', dark: '#2a2618' }
const PACE: SneakerColours = { upper: ['#ffffff', '#e7e2dc'], accent: '#6d5a54', sole: '#f6f3ef', dark: '#3a3331' }
const TRAIL: SneakerColours = { upper: ['#e1e5e8', '#b5bdc3'], accent: '#7aa2b9', sole: '#eff2f4', dark: '#22282c' }
const STRIPE: SneakerColours = { upper: ['#ffffff', '#e8e5e0'], accent: '#c3262e', sole: '#f7f5f1', dark: '#1d2a4a', stripes: true }
const LEATHER: SneakerColours = { upper: ['#f4ead9', '#dacbb0'], accent: '#9a6b43', sole: '#f8f4ec', dark: '#4a3626' }
const NIGHT: SneakerColours = { upper: ['#eef2f5', '#aab6c0'], accent: '#ff7a3d', sole: '#f4f4f2', dark: '#1b1f24' }

/** A shoe resting on a surface whose top is at `top`: placed so its sole sits on it. */
const on = (top: number, x: number, scale: number): { x: number; y: number; scale: number } => ({
  x,
  y: top - 172 * scale,
  scale
})

export const STRADA_ART: Record<string, string> = {
  // Court Everyday: on a concrete block, grey studio.
  'model-grey.jpg': picture(
    600,
    800,
    `<rect width="600" height="800" fill="url(#wall)"/><rect y="600" width="600" height="200" fill="#cbc8c1"/>
<path d="M120 520 L480 520 L480 700 L120 700 Z" fill="#b9b5ae"/><path d="M120 500 L480 500 L480 520 L120 520 Z" fill="#d6d3cd"/>
${sneaker(COURT, on(510, 80, 1.1))}`,
    vgrad('wall', '#e9e8e4', '#d5d3ce')
  ),
  // 02 Road: on a wooden stool, white studio.
  'model-stool.jpg': picture(
    600,
    800,
    `<rect width="600" height="800" fill="url(#wall)"/>
<g stroke="#8d5630" stroke-width="16" stroke-linecap="round"><path d="M170 520 L130 800"/><path d="M430 520 L470 800"/><path d="M250 530 L240 800"/><path d="M350 530 L360 800"/></g>
<path d="M150 640 L450 640" stroke="#7a4a29" stroke-width="10"/>
<ellipse cx="300" cy="516" rx="210" ry="30" fill="#8d5630"/><ellipse cx="300" cy="504" rx="210" ry="30" fill="#b9773f"/>
${sneaker(ROAD, on(506, 90, 1.05))}`,
    vgrad('wall', '#f4f2ee', '#e2ded7')
  ),
  // Low Canvas: on a crate, warm orange light.
  'model-orange.jpg': picture(
    600,
    800,
    `<rect width="600" height="800" fill="url(#wall)"/><circle cx="420" cy="260" r="320" fill="url(#lamp)"/>
<rect x="110" y="520" width="380" height="280" fill="#7b4521"/><rect x="110" y="520" width="380" height="18" fill="#9a5a2c"/>
<g stroke="#64371a" stroke-width="4"><path d="M110 600 L490 600"/><path d="M110 690 L490 690"/></g>
${sneaker(CANVAS, on(522, 90, 1.05))}`,
    vgrad('wall', '#e9a356', '#c4612a', '#8d3c16') + glow('lamp', '#ffd59a')
  ),
  // Pace Light: a pair thrown on red cloth.
  'pair-red.jpg': picture(
    600,
    800,
    `<rect width="600" height="800" fill="url(#wall)"/>
<g filter="url(#drop)">${sneaker(PACE, { x: 70, y: 180, scale: 1.05, rotate: -18 }, false)}${sneaker(PACE, { x: 110, y: 420, scale: 1.05, rotate: -18 }, false)}</g>`,
    vgrad('wall', '#c11d22', '#8f1015') + DROP
  ),
  // Night Trail: a pair in the air, dark slate.
  'pair-dark.jpg': picture(
    600,
    800,
    `<rect width="600" height="800" fill="url(#wall)"/>
<g filter="url(#drop)">${sneaker(TRAIL, { x: 40, y: 430, scale: 0.85, rotate: -28 }, false)}${sneaker(TRAIL, { x: 150, y: 170, scale: 1.05, rotate: -40 }, false)}</g>`,
    vgrad('wall', '#2f363c', '#191d21') + DROP
  ),
  // Stripe Retro: a pair on paper blocks of colour.
  'pair-stripes.jpg': picture(
    1000,
    800,
    `<rect width="1000" height="800" fill="#efe9dc"/>
<path d="M0 0 L420 0 L300 800 L0 800 Z" fill="#2f7fd0"/><path d="M380 0 L1000 0 L1000 260 L560 620 Z" fill="#25b36a"/>
<path d="M560 620 L1000 260 L1000 520 Z" fill="#a8e2b5"/><path d="M0 720 L1000 690 L1000 800 L0 800 Z" fill="#f2c94c"/>
<g filter="url(#drop)">${sneaker(STRIPE, { x: 120, y: 420, scale: 0.95, rotate: -8, flip: true }, false)}${sneaker(STRIPE, { x: 430, y: 380, scale: 1.2, rotate: -14 }, false)}</g>`,
    DROP
  ),
  // High Leather: on a round plinth, cream studio.
  'model-white.jpg': picture(
    600,
    800,
    `<rect width="600" height="800" fill="url(#wall)"/>
<path d="M110 540 L490 540 L490 800 L110 800 Z" fill="#dcd5c8"/><ellipse cx="300" cy="540" rx="190" ry="30" fill="#ebe6dc"/>
${sneaker(LEATHER, on(540, 90, 1.05))}`,
    vgrad('wall', '#f5f3ee', '#e3ded4')
  ),
  // Night run: mid-stride over an empty road at sunset.
  'run-sunset.jpg': picture(
    600,
    800,
    `<rect width="600" height="440" fill="url(#sky)"/><circle cx="300" cy="440" r="260" fill="url(#sun)"/><circle cx="300" cy="440" r="46" fill="#ffe2a8"/>
<path d="M0 420 C80 404 160 412 240 400 C330 388 420 408 600 396 L600 440 L0 440 Z" fill="#3a2a2e"/>
<path d="M0 440 L600 440 L600 800 L0 800 Z" fill="#26232a"/><path d="M286 440 L314 440 L520 800 L80 800 Z" fill="#33303a"/>
<g fill="#f2c94c"><path d="M298 450 L302 450 L304 480 L296 480 Z"/><path d="M295 510 L305 510 L308 570 L292 570 Z"/><path d="M290 630 L310 630 L316 760 L284 760 Z"/></g>
<ellipse cx="300" cy="700" rx="170" ry="12" fill="#000" opacity=".35"/>
${sneaker(NIGHT, { x: 90, y: 470, scale: 1.05, rotate: -14 }, false)}`,
    vgrad('sky', '#26324f', '#9b5a5e', '#f0a46a') + glow('sun', '#ffb36b')
  ),
  // The hero: a stride along a boardwalk, the city in the haze behind.
  'run-bridge.jpg': picture(
    1400,
    640,
    `<rect width="1400" height="640" fill="url(#sky)"/>
<g fill="#b9b2a8"><rect x="80" y="170" width="70" height="200"/><rect x="160" y="120" width="50" height="250"/><rect x="220" y="200" width="90" height="170"/><rect x="560" y="150" width="60" height="220"/><rect x="630" y="90" width="44" height="280"/><rect x="1020" y="140" width="80" height="230"/><rect x="1110" y="190" width="60" height="180"/><rect x="1180" y="110" width="50" height="260"/></g>
<g fill="#a7a096"><rect x="330" y="230" width="80" height="140"/><rect x="700" y="210" width="110" height="160"/><rect x="880" y="180" width="70" height="190"/><rect x="1260" y="230" width="100" height="140"/></g>
<path d="M0 370 L1400 370 L1400 640 L0 640 Z" fill="#8a6f58"/>
<g stroke="#6e5644" stroke-width="3">${Array.from({ length: 22 }, (_, i) => `<path d="M${700 + (i - 11) * 18} 370 L${700 + (i - 11) * 150} 640"/>`).join('')}</g>
<path d="M0 370 L1400 370" stroke="#5b483a" stroke-width="6"/>
<g stroke="#6b5a4c" stroke-width="6"><path d="M0 300 L1400 300"/>${Array.from({ length: 15 }, (_, i) => `<path d="M${i * 100} 300 L${i * 100} 370"/>`).join('')}</g>
<ellipse cx="860" cy="430" rx="190" ry="12" fill="#000" opacity=".25"/>
${sneaker(NIGHT, { x: 660, y: 110, scale: 1.05, rotate: -10 }, false)}`,
    vgrad('sky', '#cfd3d4', '#e4dfd6')
  )
}
