// The install steps for each system, with the drawing shown above each one.

import { AppGrid } from '../components/install/art/AppGrid'
import { AppTile } from '../components/install/art/AppTile'
import { ApplicationsFolder } from '../components/install/art/ApplicationsFolder'
import { Cursor } from '../components/install/art/Cursor'
import { DragArrow } from '../components/install/art/DragArrow'
import { HandCursor } from '../components/install/art/HandCursor'
import { LinuxFiles } from '../components/install/art/LinuxFiles'
import { MacAppList } from '../components/install/art/MacAppList'
import { SmartScreen } from '../components/install/art/SmartScreen'
import { StartSearch } from '../components/install/art/StartSearch'
import { Terminal } from '../components/install/art/Terminal'
import { STORE_WINDOWS, type Os } from '../lib/os'

/** One install step: its drawing, title and text. */
export type Step = { art: React.ReactNode; title: string; body: React.ReactNode }

/** The install page for each system: title, lead, help and the three steps. */
export const STEPS: Record<Os, { title: string; lead: string; help: string; steps: Step[] }> = {
  mac: {
    title: 'Install ForgeAi in three steps',
    lead: 'It takes about a minute. ForgeAi is free, and there’s nothing to sign up for.',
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
            Find the Forge <b className="font-medium text-paper">.dmg</b> file in your Downloads
            folder and double-click it.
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
        body: 'Open it from Applications. On first launch, ForgeAi sets up what it needs for you.'
      }
    ]
  },
  windows: {
    title: 'Install ForgeAi on Windows',
    lead: 'It takes about a minute. ForgeAi is free, and there’s nothing to sign up for.',
    help: STORE_WINDOWS
      ? 'Prefer no warnings? Get ForgeAi from the Microsoft Store. Either way, ForgeAi for Windows needs a 64-bit PC.'
      : 'Pick the file for your computer. ForgeAi for Windows needs a 64-bit PC.',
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
            <a
              href="/code-signing"
              className="underline decoration-line underline-offset-4 hover:text-paper"
            >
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
        body: 'Find it in the Start menu. On first launch, ForgeAi sets up what it needs for you.'
      }
    ]
  },
  linux: {
    title: 'Install ForgeAi on Linux',
    lead: 'It takes a minute or two. ForgeAi is free, and there’s nothing to sign up for.',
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
            The <b className="font-medium text-paper">AppImage</b> runs on most systems. On Debian
            or Ubuntu, the <b className="font-medium text-paper">.deb</b> installs like any other
            app.
          </>
        )
      },
      {
        art: <Terminal />,
        title: 'Make it runnable',
        body: (
          <>
            Allow the AppImage to run, then open it. For the .deb:{' '}
            <code className="font-mono text-[13px] text-paper">
              sudo apt install ./forge_*_amd64.deb
            </code>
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
        body: 'Open it from your apps (if you installed the .deb). On first launch, ForgeAi sets up what it needs.'
      }
    ]
  }
}
