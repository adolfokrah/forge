import { TourSidebar } from './TourSidebar'

/** A pretend Forge window, drawn like the app: the sidebar, and Home or a project beside it. */
export function AppWindow({
  project,
  chat,
  working,
  children
}: {
  /** The open project's name, or null on Home. */
  project: string | null
  /** The open chat's title, listed under the project. */
  chat?: string
  /** Its reply is being written. */
  working?: boolean
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <div className="absolute inset-0 flex bg-ink text-[14px] text-paper [--shell-inset:0px] [--window-controls:0px]">
      <TourSidebar project={project} chat={chat} working={working} />
      <div className="relative flex min-w-0 flex-1 border-l border-line">{children}</div>
    </div>
  )
}
