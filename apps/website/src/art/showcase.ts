// The sample sites' pictures (the "Sites you could finish this weekend" row), drawn.
// Keyed by the names the sites already use. Each is 1000 x 625, the sites' 16:10 frame.

import { rand, repeat, ridge } from './shapes'
import { glow, picture, vgrad } from './svg'

const W = 1000
const H = 625

/** Mountains in layers, far ones paler: a sky, a sun, and `colours` from far to near. */
const range = (sky: string[], sun: [number, number, string] | null, colours: string[], seed: number): string =>
  picture(
    W,
    H,
    `<rect width="${W}" height="${H}" fill="url(#sky)"/>${sun ? `<circle cx="${sun[0]}" cy="${sun[1]}" r="220" fill="url(#sun)"/><circle cx="${sun[0]}" cy="${sun[1]}" r="34" fill="${sun[2]}" opacity=".9"/>` : ''}
${colours.map((c, i) => ridge(W, H, 300 + i * 70, 90 - i * 10, seed + i * 1.7, c)).join('')}`,
    vgrad('sky', ...sky) + (sun ? glow('sun', sun[2]) : '')
  )

/** A vase's outline: a belly of `belly` wide, a neck of `neck` wide, `h` tall, standing at (cx, base). */
const vase = (cx: number, base: number, h: number, belly: number, neck: number, fill: string): string => {
  const b = belly / 2
  const n = neck / 2
  return `<path d="M${cx - n} ${base - h} C${cx - n} ${base - h * 0.8} ${cx - b * 1.15} ${base - h * 0.62} ${cx - b} ${base - h * 0.3} C${cx - b * 0.92} ${base - h * 0.05} ${cx - b * 0.6} ${base} ${cx - b * 0.5} ${base} L${cx + b * 0.5} ${base} C${cx + b * 0.6} ${base} ${cx + b * 0.92} ${base - h * 0.05} ${cx + b} ${base - h * 0.3} C${cx + b * 1.15} ${base - h * 0.62} ${cx + n} ${base - h * 0.8} ${cx + n} ${base - h} Z" fill="${fill}"/>
<path d="M${cx + b * 0.2} ${base - h * 0.75} C${cx + b * 0.9} ${base - h * 0.6} ${cx + b * 0.95} ${base - h * 0.2} ${cx + b * 0.45} ${base - 2} L${cx + b * 0.5} ${base} C${cx + b * 0.6} ${base} ${cx + b * 0.92} ${base - h * 0.05} ${cx + b} ${base - h * 0.3} C${cx + b * 1.15} ${base - h * 0.62} ${cx + n} ${base - h * 0.8} ${cx + n} ${base - h} Z" fill="#000" opacity=".08"/>
<ellipse cx="${cx}" cy="${base - h}" rx="${n}" ry="${n * 0.25}" fill="#000" opacity=".25"/>`
}

/** A round loaf, dusted with flour, with its score opening into an ear. */
const loaf = (cx: number, cy: number, r: number): string =>
  `<ellipse cx="${cx}" cy="${cy + r * 0.62}" rx="${r * 1.05}" ry="${r * 0.18}" fill="#000" opacity=".3"/>
<path d="M${cx - r} ${cy + r * 0.55} C${cx - r * 1.08} ${cy - r * 0.2} ${cx - r * 0.55} ${cy - r * 0.78} ${cx} ${cy - r * 0.78} C${cx + r * 0.55} ${cy - r * 0.78} ${cx + r * 1.08} ${cy - r * 0.2} ${cx + r} ${cy + r * 0.55} C${cx + r * 0.6} ${cy + r * 0.72} ${cx - r * 0.6} ${cy + r * 0.72} ${cx - r} ${cy + r * 0.55} Z" fill="url(#crust)"/>
<path d="M${cx - r * 0.7} ${cy - r * 0.1} C${cx - r * 0.3} ${cy - r * 0.62} ${cx + r * 0.35} ${cy - r * 0.6} ${cx + r * 0.72} ${cy - r * 0.05}" stroke="#f1dcb4" stroke-width="${r * 0.08}" fill="none" stroke-linecap="round"/>
<path d="M${cx - r * 0.66} ${cy - r * 0.02} C${cx - r * 0.3} ${cy - r * 0.5} ${cx + r * 0.32} ${cy - r * 0.5} ${cx + r * 0.68} ${cy + r * 0.04}" stroke="#7a3f17" stroke-width="${r * 0.03}" fill="none"/>
${repeat(40, (i) => `<circle cx="${cx + (rand(i + cx) - 0.5) * r * 1.4}" cy="${cy - r * 0.2 + (rand(i * 3 + cy) - 0.5) * r * 0.8}" r="${1 + rand(i * 7) * 3}" fill="#fff" opacity="${0.25 + rand(i * 5) * 0.4}"/>`)}`

export const SHOWCASE_ART: Record<string, string> = {
  /* ---------- Landscape photographer ---------- */
  'land-1': range(['#30465f', '#c98b6b', '#f3c48e'], [700, 330, '#ffd8a0'], ['#8f6a62', '#6b4f50', '#4a3a40', '#2c2430'], 1),
  'land-2': range(['#4b4a7d', '#a984a8', '#e7b7a8'], null, ['#9a87a6', '#76658a', '#54476b', '#352c49'], 4),
  'land-3': range(['#c9cfd8', '#e8d9d0'], [300, 290, '#fff1de'], ['#a9b4c8', '#8796b0', '#66779a', '#495a7e'], 7),

  /* ---------- Architect ---------- */
  'arch-1': picture(
    W,
    H,
    `<rect width="${W}" height="${H}" fill="url(#sky)"/>
<circle cx="140" cy="330" r="120" fill="#c8732e"/><circle cx="220" cy="270" r="90" fill="#d98a3a"/><rect x="170" y="330" width="14" height="160" fill="#4a3424"/>
<circle cx="880" cy="300" r="110" fill="#5d7a4a"/><circle cx="810" cy="360" r="80" fill="#4d6a3c"/><rect x="860" y="350" width="14" height="140" fill="#3a2c20"/>
<rect x="270" y="330" width="500" height="160" fill="#c9c6bf"/><rect x="300" y="370" width="200" height="120" fill="#2c3136"/><rect x="560" y="380" width="80" height="110" fill="#7a5a3c"/>
<rect x="320" y="170" width="460" height="160" fill="#a27650"/>${repeat(46, (i) => `<rect x="${326 + i * 10}" y="176" width="4" height="148" fill="#6e4a2e" opacity=".55"/>`)}
<rect x="250" y="160" width="560" height="14" fill="#e7e4de"/><rect x="250" y="318" width="560" height="14" fill="#e7e4de"/>
<rect x="400" y="200" width="150" height="110" fill="#262b30"/><path d="M400 200 L470 200 L400 280 Z" fill="#fff" opacity=".08"/>
<rect y="490" width="${W}" height="${H - 490}" fill="#8d8a85"/><rect y="490" width="${W}" height="10" fill="#b5b1aa"/>
<path d="M0 560 L1000 545" stroke="#d6d2ca" stroke-width="4" stroke-dasharray="40 30"/>`,
    vgrad('sky', '#dfe6ea', '#f1eee8')
  ),
  'arch-2': picture(
    W,
    H,
    `<rect width="${W}" height="${H}" fill="url(#sky)"/>
<rect x="230" y="200" width="200" height="425" fill="#d8c3a2"/><rect x="430" y="120" width="230" height="505" fill="#e3cfae"/><rect x="660" y="240" width="160" height="385" fill="#c8b190"/>
<rect x="430" y="120" width="40" height="505" fill="#000" opacity=".06"/><rect x="660" y="240" width="160" height="385" fill="#000" opacity=".1"/>
${repeat(9, (r) => repeat(3, (c) => `<rect x="${252 + c * 60}" y="${230 + r * 44}" width="34" height="24" fill="#5a4a3a" opacity=".75"/>`))}
${repeat(11, (r) => repeat(4, (c) => `<rect x="${452 + c * 52}" y="${150 + r * 44}" width="30" height="24" fill="#5a4a3a" opacity=".75"/>`))}
${repeat(8, (r) => `<rect x="660" y="${270 + r * 44}" width="160" height="6" fill="#efe1c7"/>`)}`,
    vgrad('sky', '#7fb2dc', '#c5dcef')
  ),

  /* ---------- Bakery ---------- */
  'bakery-1': picture(
    W,
    H,
    `<rect width="${W}" height="${H}" fill="#2a1f19"/>${repeat(6, (i) => `<rect y="${i * 110}" width="${W}" height="2" fill="#000" opacity=".35"/>`)}
<path d="M160 470 L240 260 L760 230 L860 480 L780 560 L200 560 Z" fill="#efe9de"/><path d="M200 560 L780 560 L860 480 L830 470 L760 540 L230 540 Z" fill="#d8d0c2"/>
<path d="M250 470 C250 330 360 270 500 270 C640 270 750 330 750 470 Z" fill="#8c4a1e"/>
<path d="M275 470 C275 345 370 295 500 295 C630 295 725 345 725 470 Z" fill="#e8cf9e"/>
${repeat(60, (i) => `<ellipse cx="${300 + rand(i) * 400}" cy="${330 + rand(i + 9) * 130}" rx="${3 + rand(i + 3) * 9}" ry="${2 + rand(i + 5) * 5}" fill="#c9a46a" opacity=".8"/>`)}
<rect x="240" y="466" width="520" height="10" fill="#6b3613"/>`
  ),
  'bakery-2': picture(
    W,
    H,
    `<rect width="${W}" height="${H}" fill="url(#wall)"/><rect y="440" width="${W}" height="${H - 440}" fill="#6b4a33"/>
${loaf(330, 390, 240)}${loaf(790, 360, 170)}`,
    vgrad('wall', '#3a2a20', '#20160f') + vgrad('crust', '#c98a4b', '#8b4a1c', '#5c2d10')
  ),

  /* ---------- Ceramics studio ---------- */
  'clay-vases': picture(
    W,
    H,
    `<rect width="${W}" height="${H}" fill="url(#wall)"/>
<rect x="180" y="440" width="640" height="185" fill="#d9d3c9"/><rect x="180" y="430" width="640" height="14" fill="#e8e3da"/>
<ellipse cx="500" cy="438" rx="300" ry="10" fill="#000" opacity=".12"/>
${vase(340, 438, 220, 150, 60, '#e4d7c3')}${vase(500, 438, 170, 130, 50, '#d8c7ad')}${vase(650, 438, 250, 170, 70, '#e9dcc8')}`,
    vgrad('wall', '#ebe6dd', '#d8d1c5')
  ),
  'ring-vase': picture(
    W,
    H,
    `<rect width="${W}" height="${H}" fill="url(#wall)"/><rect y="500" width="${W}" height="${H - 500}" fill="#e2d9cb"/>
<ellipse cx="500" cy="505" rx="190" ry="14" fill="#000" opacity=".14"/>
<rect x="468" y="110" width="64" height="60" rx="8" fill="#d9c8ad"/>
<path d="M500 140 a185 185 0 1 0 0.1 0 Z M500 245 a80 80 0 1 1 -0.1 0 Z" fill="#e7d9c3" fill-rule="evenodd" transform="translate(0 -10)"/>
<path d="M610 160 a185 185 0 0 1 -60 330 a185 185 0 0 0 120 -270 Z" fill="#000" opacity=".07"/>`,
    vgrad('wall', '#efe9e0', '#e3dbcf')
  ),
  hero: picture(
    W,
    H,
    `<rect width="${W}" height="${H}" fill="#d9cdb8"/><path d="M380 0 L1000 0 L1000 520 L620 520 Z" fill="#ecdfc6"/>
<path d="M0 520 L1000 520 L1000 625 L0 625 Z" fill="#cbbea8"/>
<path d="M560 520 L620 520 L1000 360 L1000 420 Z" fill="#000" opacity=".06"/>
${vase(420, 522, 150, 110, 26, '#d6c7b0')}${vase(560, 522, 120, 130, 40, '#e5dccd')}`
  ),

  /* ---------- Coffee bar ---------- */
  'coffee-1': picture(
    W,
    H,
    `<rect width="${W}" height="${H}" fill="url(#wall)"/>
<rect y="440" width="${W}" height="${H - 440}" fill="#c9b8a0"/><rect y="440" width="${W}" height="14" fill="#e2d5c1"/>
<g stroke="#1d1a18" stroke-width="12"><path d="M300 440 L300 180 L520 180 L520 440"/></g><rect x="290" y="250" width="240" height="14" fill="#1d1a18"/>
<path d="M350 264 L470 264 L430 330 L390 330 Z" fill="#f0ebe3"/>
<path d="M370 360 C350 380 350 430 370 440 L450 440 C470 430 470 380 450 360 Z" fill="#fff" opacity=".35"/><path d="M362 400 C360 420 366 436 372 440 L448 440 C454 436 460 420 458 400 Z" fill="#5a3218"/>
<path d="M410 330 L410 380" stroke="#6b3a1c" stroke-width="4"/>
<path d="M610 210 C640 200 700 200 720 220 L720 300 C700 320 640 320 620 300 Z" fill="#2a2522"/><path d="M610 230 C560 220 520 210 470 230" stroke="#2a2522" stroke-width="10" fill="none" stroke-linecap="round"/>
<rect x="640" y="380" width="70" height="60" rx="8" fill="#efe9e0"/><rect x="740" y="390" width="56" height="50" rx="8" fill="#e2d8ca"/>`,
    vgrad('wall', '#4a3a30', '#2a201b')
  ),

  /* ---------- Restaurant ---------- */
  'food-1': picture(
    W,
    H,
    `<rect width="${W}" height="${H}" fill="#3b2a1f"/>${repeat(5, (i) => `<rect y="${i * 140 + 40}" width="${W}" height="3" fill="#000" opacity=".35"/>`)}
<ellipse cx="500" cy="330" rx="330" ry="250" fill="#000" opacity=".35"/>
<ellipse cx="500" cy="312" rx="320" ry="240" fill="#f4f1ec"/><ellipse cx="500" cy="312" rx="230" ry="170" fill="#e8e3da"/>
${repeat(26, (i) => `<ellipse cx="${500 + (rand(i) - 0.5) * 60}" cy="${305 + (rand(i + 4) - 0.5) * 40}" rx="${60 + rand(i + 1) * 110}" ry="${40 + rand(i + 2) * 70}" transform="rotate(${rand(i + 3) * 180} 500 305)" stroke="#e9b84a" stroke-width="5" fill="none" opacity=".9"/>`)}
<path d="M430 270 C470 230 560 240 580 290 C600 340 520 360 470 340 C420 320 400 300 430 270 Z" fill="#9c2f19"/>
${repeat(10, (i) => `<circle cx="${450 + rand(i + 20) * 120}" cy="${270 + rand(i + 30) * 70}" r="${5 + rand(i) * 6}" fill="#6e1f10"/>`)}
<path d="M540 250 C560 230 590 236 592 256 C580 270 556 268 540 250 Z" fill="#3f7a2c"/><path d="M520 240 C526 216 552 210 560 226 C552 244 534 248 520 240 Z" fill="#4f8c36"/>`
  ),
  'food-2': picture(
    W,
    H,
    `<rect width="${W}" height="${H}" fill="#6a4630"/>${repeat(7, (i) => `<rect y="${i * 95}" width="${W}" height="2" fill="#000" opacity=".25"/>`)}
<path d="M120 330 C260 210 740 210 880 300 C740 440 260 440 120 330 Z" fill="#000" opacity=".3" transform="translate(0 30)"/>
<path d="M120 320 C260 200 740 200 880 290 C740 430 260 430 120 320 Z" fill="#191716"/><path d="M180 316 C300 236 700 236 820 294 C700 390 300 390 180 316 Z" fill="#242120"/>
${repeat(18, (i) => `<path d="M${300 + rand(i) * 180} ${270 + rand(i + 1) * 60} C${380 + rand(i + 2) * 120} ${240 + rand(i + 3) * 60} ${480 + rand(i + 4) * 120} ${330 + rand(i + 5) * 40} ${600 + rand(i + 6) * 120} ${280 + rand(i + 7) * 60}" stroke="#f0dfb2" stroke-width="12" fill="none" stroke-linecap="round" opacity=".95"/>`)}
${repeat(30, (i) => `<circle cx="${330 + rand(i + 40) * 340}" cy="${270 + rand(i + 50) * 80}" r="${3 + rand(i) * 4}" fill="#3d7a2a"/>`)}`
  ),

  /* ---------- Run club ---------- */
  'run-1': picture(
    W,
    H,
    `<rect width="${W}" height="${H}" fill="url(#sky)"/><circle cx="520" cy="300" r="260" fill="url(#sun)"/>
<path d="M0 300 C60 180 140 160 200 220 C250 170 300 200 360 300 Z" fill="#1b2026"/><path d="M640 300 C700 190 790 170 860 230 C910 180 980 200 1000 230 L1000 300 Z" fill="#1b2026"/>
<rect y="300" width="${W}" height="${H - 300}" fill="#1f262d"/>
<path d="M490 300 L550 300 L860 625 L140 625 Z" fill="url(#road)"/>
<path d="M516 300 L524 300 L540 625 L500 625 Z" fill="#f4d8a8" opacity=".25"/>
<g fill="#151a1f"><circle cx="520" cy="262" r="6"/><path d="M515 270 L526 270 L530 290 L524 300 L516 300 L512 288 Z"/></g>`,
    vgrad('sky', '#22344d', '#6a6f86', '#e3a26c') + glow('sun', '#f5b47a') + vgrad('road', '#d79a68', '#3a4654', '#1a2027')
  ),
  'run-2': picture(
    W,
    H,
    `<rect width="${W}" height="${H}" fill="#b6563a"/>
${repeat(7, (i) => `<ellipse cx="500" cy="${700 + i * 10}" rx="${900 - i * 90}" ry="${560 - i * 70}" stroke="#f3e8dc" stroke-width="5" fill="none"/>`)}
<ellipse cx="500" cy="770" rx="270" ry="150" fill="#5e8a4c"/>`
  ),

  /* ---------- Hair salon ---------- */
  'salon-1': picture(
    W,
    H,
    `<rect width="${W}" height="${H}" fill="url(#wall)"/><rect y="470" width="${W}" height="${H - 470}" fill="#8c8c8a"/>
<path d="M330 470 L330 170 C330 90 380 50 450 50 C520 50 570 90 570 170 L570 470 Z" fill="#cfd1d1"/><path d="M350 470 L350 175 C350 105 392 72 450 72 C508 72 550 105 550 175 L550 470 Z" fill="#a9acad"/>
<path d="M380 470 L380 330 C380 300 400 290 450 290 C500 290 520 300 520 330 L520 470 Z" fill="#3a3a3a"/><rect x="430" y="470" width="40" height="110" fill="#2a2a2a"/><ellipse cx="450" cy="585" rx="110" ry="14" fill="#2a2a2a"/>
<rect x="700" y="380" width="80" height="90" rx="6" fill="#d8d8d6"/>${repeat(9, (i) => `<path d="M740 380 C${700 + i * 10} 300 ${690 + i * 14} ${250 + rand(i) * 40} ${680 + i * 16} ${220 + rand(i + 1) * 60}" stroke="#4e4e4c" stroke-width="5" fill="none"/>`)}`,
    vgrad('wall', '#e6e6e4', '#bdbdbb')
  ),
  'salon-2': picture(
    W,
    H,
    `<rect width="${W}" height="${H}" fill="url(#wall)"/>
${repeat(34, (i) => `<path d="M${120 + i * 6} ${120 + rand(i) * 60} C${360 + rand(i + 1) * 120} ${40 + rand(i + 2) * 200} ${560 + rand(i + 3) * 160} ${380 + rand(i + 4) * 160} ${900 + rand(i + 5) * 80} ${260 + rand(i + 6) * 260}" stroke="${['#c98a4b', '#e0b47a', '#a8642e', '#f1d3a0'][i % 4]}" stroke-width="${4 + rand(i + 7) * 8}" fill="none" stroke-linecap="round" opacity=".85"/>`)}`,
    vgrad('wall', '#f3e3cf', '#e8c9a4')
  )
}
