/** A drawn sourdough loaf with wheat, standing in for the bakery's photo. */
export function LoafArt(): React.JSX.Element {
  return (
    <svg viewBox="0 0 320 260" className="bk-art-svg" aria-hidden>
      <defs>
        <linearGradient id="bk-crust" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c98a4b" />
          <stop offset="1" stopColor="#8a4f24" />
        </linearGradient>
      </defs>
      <ellipse cx="160" cy="214" rx="118" ry="14" fill="#000" opacity="0.12" />
      <path
        d="M52 182c0-58 48-96 108-96s108 38 108 96c0 18-14 28-32 28H84c-18 0-32-10-32-28z"
        fill="url(#bk-crust)"
      />
      <path
        d="M98 120c18 22 22 50 14 78M150 100c14 26 16 62 6 104M204 112c14 24 16 56 6 92"
        stroke="#f3d7a8"
        strokeWidth="7"
        strokeLinecap="round"
        fill="none"
        opacity="0.85"
      />
      <g stroke="#7a5a2c" strokeWidth="3" fill="none" strokeLinecap="round">
        <path d="M262 40c-6 30-4 60 6 92" />
        <path d="M262 52c10-2 16 4 18 12M260 70c10-2 16 4 18 12M262 88c10-2 16 4 18 12" />
        <path d="M262 52c-10-2-14 4-16 12M260 70c-10-2-14 4-16 12M262 88c-10-2-14 4-16 12" />
      </g>
    </svg>
  )
}
