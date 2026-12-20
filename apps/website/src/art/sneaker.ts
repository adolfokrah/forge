// The Strada sneaker, drawn side on (toe to the right) in a 400 x 180 box. Every shop
// picture is this shoe in its own colours, on its own set.

export interface SneakerColours {
  /** The upper, lit from above: top and bottom of its gradient. */
  upper: [string, string]
  /** The wave on its side, and the heel tab. */
  accent: string
  /** The thick sole under the upper. */
  sole: string
  /** The thin tread at the bottom, the collar lining, the tongue and the laces. */
  dark: string
  /** Two stripes instead of the wave (the Stripe Retro). */
  stripes?: boolean
}

export interface Placement {
  x: number
  y: number
  /** 1 is 400 units wide. */
  scale?: number
  /** Degrees, around the shoe's middle. */
  rotate?: number
  /** Toe to the left. */
  flip?: boolean
}

let count = 0

/** One shoe at a place on the picture, with a soft shadow under it unless it floats. */
export function sneaker(c: SneakerColours, at: Placement, shadow = true): string {
  const id = `up${count++}`
  const s = at.scale ?? 1
  const flip = at.flip ? ' translate(400 0) scale(-1 1)' : ''
  const side = c.stripes
    ? `<path d="M96 120 C150 116 210 100 262 84" stroke="${c.accent}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M110 104 C160 100 208 88 250 72" stroke="${c.dark}" stroke-width="6" fill="none" stroke-linecap="round" opacity=".8"/>`
    : `<path d="M84 122 C120 124 160 104 200 102 C232 100 252 112 286 112 C252 120 226 112 198 114 C160 116 128 130 84 122 Z" fill="${c.accent}"/>`
  return `<g transform="translate(${at.x} ${at.y}) scale(${s}) rotate(${at.rotate ?? 0} 200 110)${flip}">
<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.upper[0]}"/><stop offset="1" stop-color="${c.upper[1]}"/></linearGradient></defs>
${shadow ? '<ellipse cx="206" cy="176" rx="178" ry="7" fill="#000" opacity=".16"/>' : ''}
<path d="M30 156 C28 166 36 172 48 172 L300 172 C338 172 368 164 388 146 L382 140 C364 152 338 160 300 160 L34 160 Z" fill="${c.dark}"/>
<path d="M28 132 C24 148 30 160 44 160 L300 160 C336 160 364 152 384 140 C392 134 390 124 380 122 L44 128 Z" fill="${c.sole}"/>
<path d="M50 148 L296 148 C326 148 350 142 370 132" stroke="#000" stroke-opacity=".1" stroke-width="1.6" fill="none"/>
<path d="M30 130 C24 106 28 82 48 70 C56 64 68 64 78 70 C92 80 108 84 124 80 L132 76 C136 60 144 48 156 46 C166 44 172 52 176 62 C204 84 250 98 300 106 C344 112 378 116 386 126 C388 130 386 132 380 132 L44 132 Z" fill="url(#${id})"/>
<path d="M30 130 C24 106 28 82 48 70 C54 66 62 66 68 68 C62 88 64 112 74 130 Z" fill="#000" opacity=".07"/>
<path d="M318 108 C350 112 378 116 386 126 C388 130 386 132 380 132 L320 132 C310 124 310 114 318 108 Z" fill="#000" opacity=".07"/>
<path d="M50 69 C62 63 74 66 84 73 C98 83 114 84 130 77 C126 86 104 92 82 86 C66 82 56 76 50 69 Z" fill="${c.dark}"/>
<path d="M132 76 C136 60 144 48 156 46 C166 44 172 52 176 62 C164 60 150 66 140 78 Z" fill="${c.dark}" opacity=".85"/>
<path d="M146 72 C180 74 230 96 270 106" stroke="#000" stroke-opacity=".08" stroke-width="16" fill="none" stroke-linecap="round"/>
<g stroke="${c.dark}" stroke-width="3" stroke-linecap="round" opacity=".7"><path d="M160 64 L168 80"/><path d="M182 70 L188 87"/><path d="M204 78 L209 94"/><path d="M226 86 L230 101"/><path d="M248 94 L251 107"/></g>
${side}
<path d="M30 104 C28 92 32 80 40 72" stroke="${c.accent}" stroke-width="7" fill="none" stroke-linecap="round"/>
</g>`
}
