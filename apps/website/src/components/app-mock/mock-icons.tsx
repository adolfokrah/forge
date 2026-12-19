/** Line icons used inside the Forge window (AppMock), drawn like the app's own. */

type P = { className?: string }
const line = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, 'aria-hidden': true } as const

export const SidebarIcon = (p: P) => (
  <svg {...line} {...p}><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M9 4v16" /></svg>
)
export const SearchIcon = (p: P) => (
  <svg {...line} {...p}><circle cx="11" cy="11" r="6" /><path d="m20 20-4.5-4.5" /></svg>
)
export const PlusIcon = (p: P) => (
  <svg {...line} {...p}><path d="M12 5v14M5 12h14" /></svg>
)
export const GridIcon = (p: P) => (
  <svg {...line} {...p}>
    <rect x="3" y="3" width="8" height="8" rx="1.5" /><rect x="13" y="3" width="8" height="8" rx="1.5" />
    <rect x="3" y="13" width="8" height="8" rx="1.5" /><rect x="13" y="13" width="8" height="8" rx="1.5" />
  </svg>
)
export const PlugIcon = (p: P) => (
  <svg {...line} {...p}><path d="M9 7V4h6v3M8 12h8M6 7h12l-1 13H7z" strokeLinejoin="round" /></svg>
)
export const DotsIcon = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...p}>
    <circle cx="5" cy="12" r="1.6" /><circle cx="12" cy="12" r="1.6" /><circle cx="19" cy="12" r="1.6" />
  </svg>
)
export const Chevron = ({ className = 'chev' }: P) => (
  <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true" className={className}>
    <path d="m3 4.5 3 3 3-3" />
  </svg>
)
export const ShieldIcon = (p: P) => (
  <svg {...line} {...p}><path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6z" strokeLinejoin="round" /></svg>
)
export const ShieldCheckIcon = (p: P) => (
  <svg {...line} {...p}>
    <path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6z" strokeLinejoin="round" /><path d="m9 12 2 2 4-4" />
  </svg>
)
export const WarningIcon = (p: P) => (
  <svg {...line} {...p}><path d="M12 4 2.5 20h19z" strokeLinejoin="round" /><path d="M12 10v4M12 17h0" /></svg>
)
export const MicIcon = (p: P) => (
  <svg {...line} {...p}><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>
)
export const GitHubMark = (p: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...p}>
    <path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.8c-2.8.6-3.4-1.3-3.4-1.3-.4-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.4 1.1 2.9.8.1-.6.4-1.1.7-1.3-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.6 0 0 .8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .5 1.3.2 2.3.1 2.6.6.7 1 1.6 1 2.7 0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z" />
  </svg>
)
export const GlobeIcon = (p: P) => (
  <svg {...line} {...p}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></svg>
)
export const PenIcon = (p: P) => (
  <svg {...line} {...p}><path d="M4 20h4L19 9l-4-4L4 16z" strokeLinejoin="round" /><path d="m13 7 4 4" /></svg>
)
export const PhoneIcon = (p: P) => (
  <svg {...line} {...p}><rect x="7" y="3" width="10" height="18" rx="2" /><path d="M11 18h2" /></svg>
)
export const DesktopIcon = (p: P) => (
  <svg {...line} {...p}><rect x="3" y="4" width="18" height="12" rx="1.5" /><path d="M8 20h8M12 16v4" /></svg>
)
export const ExternalIcon = (p: P) => (
  <svg {...line} {...p}><path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6" /></svg>
)
export const PageIcon = (p: P) => (
  <svg {...line} {...p}><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 8h6M9 12h6" /></svg>
)
export const StyleIcon = (p: P) => (
  <svg {...line} {...p}><circle cx="12" cy="12" r="9" /><path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor" /></svg>
)
export const CursorIcon = (p: P) => (
  <svg {...line} {...p}><path d="m5 3 14 8-6 2-2 6z" strokeLinejoin="round" /></svg>
)
export const HandIcon = (p: P) => (
  <svg {...line} {...p}>
    <path d="M8 13V5a1.5 1.5 0 0 1 3 0v6M11 11V4a1.5 1.5 0 0 1 3 0v7M14 11V6a1.5 1.5 0 0 1 3 0v8c0 4-2.5 7-6 7s-5-2-7-6l-1-2a1.5 1.5 0 0 1 2.6-1.5L8 13" />
  </svg>
)
export const NoteIcon = (p: P) => (
  <svg {...line} {...p}><path d="M4 4h16v12H9l-5 4z" strokeLinejoin="round" /></svg>
)
export const DrawIcon = (p: P) => (
  <svg {...line} {...p}><path d="M4 20c4-1 6-5 9-9l3 3c-4 3-8 5-9 9M15 6l3 3 2-2-3-3z" /></svg>
)
