// Small drawings for the install steps, built from the Forge app icon and plain shapes.
// Each sits in the dark top half of a step card (see routes/install.tsx).
const ICON = '/apple-touch-icon.png'

export function Cursor({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`absolute size-[26px] drop-shadow-[0_2px_3px_rgb(0_0_0/0.6)] ${className}`}
    >
      <path d="M5 3l13 7-6 1.6L9.5 18z" fill="#fff" stroke="#000" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  )
}

export function HandCursor({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`absolute size-7 drop-shadow-[0_2px_3px_rgb(0_0_0/0.6)] ${className}`}
    >
      <path
        d="M8 11V6.5a1.5 1.5 0 013 0V10m0-1.5a1.5 1.5 0 013 0V10m0-.5a1.5 1.5 0 013 0V14c0 3.5-2.2 6-5.5 6-2.6 0-3.8-1.2-5.2-3.4L4.8 14a1.4 1.4 0 012.3-1.6L8 13.5"
        fill="#fff"
        stroke="#000"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** The Forge app icon on a raised tile, with an optional tag (EXE) and a label under it. */
export function AppTile({ label, tag }: { label?: string; tag?: string }) {
  return (
    <div className="grid justify-items-center">
      <span className="relative grid size-[84px] place-items-center rounded-[20px] border border-[#2c2c2c] bg-gradient-to-b from-[#1f1f1f] to-[#121212] shadow-[0_18px_40px_-18px_#000]">
        <img src={ICON} alt="" width={64} height={64} className="size-16 rounded-[14px]" />
        {tag && (
          <em className="absolute -right-2.5 -bottom-1.5 rounded-[5px] border border-[#3a3a3a] bg-[#2a2a2a] px-1.5 py-0.5 text-[10px] font-semibold tracking-wide not-italic">
            {tag}
          </em>
        )}
      </span>
      {label && <p className="mt-2.5 text-center text-[12.5px] text-muted">{label}</p>}
    </div>
  )
}

export function ApplicationsFolder() {
  return (
    <div className="grid justify-items-center">
      <svg viewBox="0 0 64 52" width={64} height={52} aria-hidden="true">
        <path d="M3 8a4 4 0 014-4h16l5 5h29a4 4 0 014 4v31a4 4 0 01-4 4H7a4 4 0 01-4-4z" fill="#2a2a2a" stroke="#3a3a3a" />
        <path d="M3 16h58v28a4 4 0 01-4 4H7a4 4 0 01-4-4z" fill="#333" />
        <path d="M24 26l8 7 8-7M32 33V21" stroke="#9a9a9a" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      </svg>
      <p className="mt-2.5 text-[12.5px] text-muted">Applications</p>
    </div>
  )
}

export function DragArrow() {
  return <span className="h-0.5 w-[70px] bg-[repeating-linear-gradient(90deg,#555_0_6px,transparent_6px_11px)]" />
}

/** A Finder-style list of apps with Forge picked. */
export function MacAppList() {
  return (
    <div className="w-[250px] overflow-hidden rounded-[10px] border border-[#2a2a2a] bg-[#111] text-[13px]">
      <div className="flex items-center gap-1.5 border-b border-[#222] px-2.5 py-[7px] text-[11.5px] text-faint">
        <b className="size-2 rounded-full bg-[#333]" />
        <b className="size-2 rounded-full bg-[#333]" />
        <b className="size-2 rounded-full bg-[#333]" />
        &nbsp;Applications
      </div>
      {['Calendar', 'Notes', 'Forge', 'Safari', 'Terminal'].map((n) =>
        n === 'Forge' ? (
          <div key={n} className="flex items-center gap-2.5 bg-[#1d3b5e] px-3 py-[7px] text-white">
            <img src={ICON} alt="" className="size-[18px] rounded-[5px]" />
            Forge
          </div>
        ) : (
          <div key={n} className="flex items-center gap-2.5 px-3 py-[7px] text-muted">
            <i className="size-[18px] rounded-[5px] bg-[#2a2a2a]" />
            {n}
          </div>
        )
      )}
    </div>
  )
}

/** Windows' "Windows protected your PC" box, as people will see it. */
export function SmartScreen() {
  return (
    <div className="w-[270px] overflow-hidden rounded-lg border border-[#1f3a5f] bg-[#0b1626] text-left text-[11.5px]">
      <div className="bg-[#0f2744] px-3 py-2.5 text-[13.5px] text-[#e6eefb]">Windows protected your PC</div>
      <div className="px-3 py-2 leading-snug text-[#aab8cc]">
        Microsoft Defender SmartScreen prevented an unrecognized app from starting.{' '}
        <u className="text-[#7fb2ff]">More info</u>
      </div>
      <div className="flex justify-end gap-1.5 px-3 pt-0.5 pb-3">
        <span className="rounded border border-[#2a5ea8] bg-[#2a5ea8] px-3 py-1 text-[#e6eefb]">Run anyway</span>
        <span className="rounded border border-[#33507a] px-3 py-1 text-[#e6eefb]">Don’t run</span>
      </div>
    </div>
  )
}

/** The Start menu search finding Forge. */
export function StartSearch() {
  return (
    <div className="w-[270px] rounded-[10px] border border-[#2a2a2a] bg-[#121212] p-3 text-left">
      <div className="flex items-center gap-2 rounded-md border-b-2 border-brand bg-[#1b1b1b] px-2.5 py-2 text-[12.5px]">
        <span className="text-faint">⌕</span> forge
      </div>
      <p className="mx-0.5 mt-3 mb-1.5 text-[11px] text-faint">Best match</p>
      <div className="flex items-center gap-2.5 rounded-lg bg-[#1d3b5e] p-2.5 text-[13px] text-white">
        <img src={ICON} alt="" className="size-[30px] rounded-[7px]" />
        <span>
          Forge
          <small className="block text-[11px] text-[#a9c3e6]">App</small>
        </span>
      </div>
    </div>
  )
}

/** The two Linux files, with the AppImage picked. */
export function LinuxFiles() {
  const doc = (name: string, on: boolean) => (
    <div className="grid justify-items-center">
      <span
        className={`relative grid h-[76px] w-[62px] place-items-center rounded-md border bg-gradient-to-b from-[#1f1f1f] to-[#141414] ${
          on ? 'border-brand shadow-[0_0_0_3px_rgb(59_155_255/0.18)]' : 'border-[#2c2c2c]'
        }`}
      >
        <span className="absolute -top-px -right-px size-4 rounded-bl bg-[linear-gradient(225deg,var(--color-ink)_50%,#2c2c2c_50%)]" />
        <img src={ICON} alt="" className="size-[34px] rounded-lg" />
      </span>
      <p className="mt-2.5 text-[12.5px] text-muted">{name}</p>
    </div>
  )
  return (
    <div className="flex gap-[34px]">
      {doc('Forge.AppImage', true)}
      {doc('forge.deb', false)}
    </div>
  )
}

/** A terminal with the two commands that make the AppImage runnable and open it. */
export function Terminal() {
  return (
    <div className="w-[290px] overflow-hidden rounded-[10px] border border-[#2a2a2a] bg-[#0c0c0c] text-left">
      <div className="relative flex items-center justify-center border-b border-[#1e1e1e] bg-[#141414] py-[7px] text-[11px] text-faint">
        Terminal
        <b className="absolute right-2 flex gap-[5px]">
          <i className="size-[9px] rounded-full bg-[#333]" />
          <i className="size-[9px] rounded-full bg-[#333]" />
          <i className="size-[9px] rounded-full bg-[#333]" />
        </b>
      </div>
      <pre className="m-0 p-3 font-mono text-[11.5px] leading-relaxed whitespace-pre-wrap text-[#cfcfcf]">
        <span className="text-[#7fd28f]">~$</span> chmod +x Downloads/Forge-*.AppImage{'\n'}
        <span className="text-[#7fd28f]">~$</span> Downloads/Forge-*.AppImage <span className="term-caret" />
      </pre>
    </div>
  )
}

/** An apps grid with Forge in it. */
export function AppGrid() {
  return (
    <div className="grid grid-cols-4 gap-x-[22px] gap-y-4 rounded-[14px] border border-[#2a2a2a] bg-[#111] px-[22px] py-[18px]">
      {Array.from({ length: 5 }, (_, i) => (
        <i key={i} className="size-11 rounded-xl bg-[#222]" />
      ))}
      <span className="grid justify-items-center gap-1 text-[10.5px]">
        <img src={ICON} alt="" className="size-11 rounded-xl shadow-[0_0_0_2px_#3b9bff]" />
        Forge
      </span>
      <i className="size-11 rounded-xl bg-[#222]" />
      <i className="size-11 rounded-xl bg-[#222]" />
    </div>
  )
}
