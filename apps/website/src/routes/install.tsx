import { Link, createFileRoute } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import {
  AppGrid,
  AppTile,
  ApplicationsFolder,
  Cursor,
  DragArrow,
  HandCursor,
  LinuxFiles,
  MacAppList,
  SmartScreen,
  StartSearch,
  Terminal
} from '../components/install-art'
import { ALL_OS, OS_ICON, SiteFooter, SiteNav, type InstallFile } from '../components/site'
import { DOWNLOADS, DOWNLOAD_LINUX_DEB, DOWNLOAD_MAC_INTEL, OS_LABEL, detectOs, type Os } from '../lib/os'

type Search = { os?: Os; file?: InstallFile; download?: boolean }

const DOWNLOADED = 'forge-downloaded'

export const Route = createFileRoute('/install')({
  validateSearch: (s: Record<string, unknown>): Search => ({
    os: ALL_OS.includes(s.os as Os) ? (s.os as Os) : undefined,
    file: s.file === 'intel' || s.file === 'deb' ? s.file : undefined,
    download: s.download === 1 || s.download === '1' || s.download === true ? true : undefined
  }),
  head: () => ({
    meta: [
      { title: 'Install Forge' },
      { name: 'robots', content: 'noindex' },
      { name: 'description', content: 'How to install Forge on Mac, Windows and Linux. It takes about a minute.' }
    ]
  }),
  component: Install
})

// Starts a file download without leaving this page. Sending the page itself to the
// file's address can leave a blank page where the browser won't download it there.
function startDownload(url: string) {
  const frame = document.createElement('iframe')
  frame.hidden = true
  frame.src = url
  document.body.appendChild(frame)
  setTimeout(() => frame.remove(), 60_000)
}

function fileUrl(os: Os, file: InstallFile = 'default') {
  if (os === 'mac' && file === 'intel') return DOWNLOAD_MAC_INTEL
  if (os === 'linux' && file === 'deb') return DOWNLOAD_LINUX_DEB
  return DOWNLOADS[os]
}

type Step = { art: React.ReactNode; title: string; body: React.ReactNode }

const STEPS: Record<Os, { title: string; lead: string; help: string; steps: Step[] }> = {
  mac: {
    title: 'Install Forge in three steps',
    lead: 'It takes about a minute. Forge is free, and there’s nothing to sign up for.',
    help: 'Pick the file for your computer. Not sure which Mac you have? Apple menu → About This Mac: “Apple M…” means Apple silicon, “Intel” means Intel.',
    steps: [
      {
        art: (
          <>
            <AppTile label="Forge.dmg" />
            <Cursor className="top-[58%] left-[58%]" />
          </>
        ),
        title: 'Open the download',
        body: (
          <>
            Find the Forge <b className="font-medium text-paper">.dmg</b> file in your Downloads folder and
            double-click it.
          </>
        )
      },
      {
        art: (
          <>
            <div className="flex items-center gap-10">
              <AppTile label="Forge" />
              <DragArrow />
              <ApplicationsFolder />
            </div>
            <HandCursor className="top-[52%] left-[30%]" />
          </>
        ),
        title: 'Drag it into Applications',
        body: 'Drag the Forge icon onto the Applications folder in the window that opens.'
      },
      {
        art: (
          <>
            <MacAppList />
            <Cursor className="top-[58%] left-[56%]" />
          </>
        ),
        title: 'Open Forge',
        body: 'Open it from Applications. On first launch, Forge sets up what it needs for you.'
      }
    ]
  },
  windows: {
    title: 'Install Forge on Windows',
    lead: 'It takes about a minute. Forge is free, and there’s nothing to sign up for.',
    help: 'Pick the file for your computer. Forge for Windows needs a 64-bit PC.',
    steps: [
      {
        art: (
          <>
            <AppTile label="Forge-Setup.exe" tag="EXE" />
            <Cursor className="top-[60%] left-[58%]" />
          </>
        ),
        title: 'Run the installer',
        body: (
          <>
            Open <b className="font-medium text-paper">Forge-Setup</b> from your Downloads folder.
          </>
        )
      },
      {
        art: (
          <>
            <SmartScreen />
            <Cursor className="top-[70%] left-[47%]" />
          </>
        ),
        title: 'If Windows asks, choose Run anyway',
        body: (
          <>
            Our installer isn’t signed yet, so Windows may stop it once. Choose{' '}
            <b className="font-medium text-paper">More info</b>, then{' '}
            <b className="font-medium text-paper">Run anyway</b>.{' '}
            <a href="/code-signing" className="underline decoration-line underline-offset-4 hover:text-paper">
              Why?
            </a>
          </>
        )
      },
      {
        art: (
          <>
            <StartSearch />
            <Cursor className="top-[66%] left-[54%]" />
          </>
        ),
        title: 'Open Forge',
        body: 'Find it in the Start menu. On first launch, Forge sets up what it needs for you.'
      }
    ]
  },
  linux: {
    title: 'Install Forge on Linux',
    lead: 'It takes a minute or two. Forge is free, and there’s nothing to sign up for.',
    help: 'Need a different file? Pick the one for your computer.',
    steps: [
      {
        art: (
          <>
            <LinuxFiles />
            <Cursor className="top-[52%] left-[36%]" />
          </>
        ),
        title: 'Pick your file',
        body: (
          <>
            The <b className="font-medium text-paper">AppImage</b> runs on most systems. On Debian or Ubuntu, the{' '}
            <b className="font-medium text-paper">.deb</b> installs like any other app.
          </>
        )
      },
      {
        art: <Terminal />,
        title: 'Make it runnable',
        body: (
          <>
            Allow the AppImage to run, then open it. For the .deb:{' '}
            <code className="font-mono text-[13px] text-paper">sudo apt install ./forge_*_amd64.deb</code>
          </>
        )
      },
      {
        art: (
          <>
            <AppGrid />
            <Cursor className="top-[62%] left-[47%]" />
          </>
        ),
        title: 'Open Forge',
        body: 'Open it from your apps (if you installed the .deb). On first launch, Forge sets up what it needs.'
      }
    ]
  }
}

const FILES: { os: Os; file: InstallFile; name: string; detail: string }[] = [
  { os: 'mac', file: 'default', name: 'Mac', detail: 'Apple silicon · .dmg' },
  { os: 'mac', file: 'intel', name: 'Mac', detail: 'Intel · .dmg' },
  { os: 'windows', file: 'default', name: 'Windows', detail: '64-bit installer · .exe' },
  { os: 'linux', file: 'default', name: 'Linux', detail: 'AppImage' },
  { os: 'linux', file: 'deb', name: 'Linux', detail: 'Debian / Ubuntu · .deb' }
]

const d = (ms: number) => ({ '--d': `${ms}ms` }) as React.CSSProperties

function Install() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  // No system in the link: show the visitor's own (Mac until we know).
  const [detected, setDetected] = useState<Os | null>(null)
  useEffect(() => setDetected(detectOs()), [])
  const os: Os = search.os ?? detected ?? 'mac'
  const page = STEPS[os]

  // This page is only for people who just clicked a download button. Arriving from one
  // starts that file once, notes it for this browser tab (so switching systems or a
  // refresh keeps the page), then drops the flag so nothing downloads twice.
  // Anyone who opens /install on its own goes to the homepage instead.
  const [started, setStarted] = useState(false)
  const [allowed, setAllowed] = useState(false)
  const once = useRef(false)
  useEffect(() => {
    if (once.current) return
    once.current = true
    if (search.download && search.os) {
      setStarted(true)
      setAllowed(true)
      try {
        sessionStorage.setItem(DOWNLOADED, '1')
      } catch {
        // storage blocked: the page still shows this time
      }
      startDownload(fileUrl(search.os, search.file))
      void navigate({ search: { os: search.os, file: search.file }, replace: true })
      return
    }
    let downloaded = false
    try {
      downloaded = sessionStorage.getItem(DOWNLOADED) === '1'
    } catch {
      // storage blocked: treat as a direct visit
    }
    if (downloaded) setAllowed(true)
    else void navigate({ to: '/', replace: true })
  }, [search.download, search.os, search.file, navigate])

  if (!allowed) return null

  return (
    <>
      <SiteNav />
      <main className="px-5 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <section className="pt-16 text-center sm:pt-24">
            {started ? (
              <span className="blur-in inline-flex items-center gap-2.5 rounded-full border border-line bg-ink-2 py-1.5 pr-3.5 pl-2 text-[13px] text-muted">
                <i className="grid size-5 place-items-center rounded-full bg-brand/15 text-xs not-italic text-brand">↓</i>
                Your download has started
              </span>
            ) : (
              <a
                href={fileUrl(os)}
                onClick={(e) => {
                  e.preventDefault()
                  startDownload(fileUrl(os))
                }}
                className="blur-in inline-flex items-center gap-2.5 rounded-full border border-line bg-ink-2 py-1.5 pr-3.5 pl-2 text-[13px] text-muted transition-colors hover:border-faint hover:text-paper"
              >
                <i className="grid size-5 place-items-center rounded-full bg-brand/15 text-xs not-italic text-brand">↓</i>
                Download Forge for {OS_LABEL[os]}
              </a>
            )}
            <h1
              className="blur-in mt-5 text-[44px] leading-none font-light tracking-[-0.045em] text-balance sm:text-6xl lg:text-[72px]"
              style={d(100)}
            >
              {page.title}
            </h1>
            <p className="blur-in mx-auto mt-4 max-w-[48ch] text-lg text-muted text-pretty" style={d(220)}>
              {page.lead}
            </p>

            {/* Switch between systems without downloading anything */}
            <div
              className="blur-in mt-6 inline-flex gap-0.5 rounded-[10px] border border-line bg-ink-2 p-1"
              style={d(280)}
              role="tablist"
              aria-label="Your computer"
            >
              {ALL_OS.map((o) => {
                const Icon = OS_ICON[o]
                const on = o === os
                return (
                  <Link
                    key={o}
                    to="/install"
                    search={{ os: o }}
                    replace
                    role="tab"
                    aria-selected={on}
                    className={`flex items-center gap-1.5 rounded-[7px] px-3.5 py-2 text-[13px] transition-colors ${
                      on ? 'bg-ink-3 text-paper shadow-[0_0_0_1px_#2a2a2a]' : 'text-muted hover:text-paper'
                    }`}
                  >
                    <Icon className="size-3.5" />
                    {OS_LABEL[o]}
                  </Link>
                )
              })}
            </div>
          </section>

          <section className="mt-14 grid gap-4 md:grid-cols-3" key={os}>
            {page.steps.map((s, i) => (
              <article
                key={s.title}
                className="blur-in overflow-hidden rounded-xl border border-line bg-ink-2"
                style={d(320 + i * 100)}
              >
                <div
                  aria-hidden="true"
                  className="relative grid h-[260px] place-items-center overflow-hidden border-b border-line bg-[radial-gradient(120%_90%_at_50%_0%,#161616,#0b0b0b)]"
                >
                  {s.art}
                </div>
                <div className="px-6 pt-6 pb-7">
                  <span className="text-[13px] text-faint tabular-nums">0{i + 1}</span>
                  <h2 className="mt-2 text-lg font-medium">{s.title}</h2>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-muted text-pretty">{s.body}</p>
                </div>
              </article>
            ))}
          </section>

          <section className="mt-16 grid gap-8 border-t border-line pt-10 lg:grid-cols-[1fr_1.4fr] lg:gap-12">
            <div>
              <h2 className="text-[32px] leading-tight font-light tracking-[-0.03em] sm:text-4xl">
                Download didn’t start?
              </h2>
              <p className="mt-2 max-w-[44ch] text-[15px] text-muted text-pretty">{page.help}</p>
            </div>
            <div className="flex flex-wrap content-start gap-2.5">
              {FILES.map((f) => {
                const Icon = OS_ICON[f.os]
                return (
                  <a
                    key={f.detail}
                    href={fileUrl(f.os, f.file)}
                    onClick={(e) => {
                      e.preventDefault()
                      startDownload(fileUrl(f.os, f.file))
                    }}
                    className="flex items-center gap-2.5 rounded-[10px] border border-line bg-ink-2 px-4 py-3 text-sm transition-colors hover:border-faint"
                  >
                    <Icon className="size-4" />
                    <span>
                      {f.name}
                      <small className="block text-xs leading-tight text-faint">{f.detail}</small>
                    </span>
                  </a>
                )
              })}
            </div>
          </section>
        </div>
      </main>
      <div className="mt-24">
        <SiteFooter />
      </div>
    </>
  )
}
