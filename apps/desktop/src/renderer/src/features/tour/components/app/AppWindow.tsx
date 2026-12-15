import { TourSidebar } from './TourSidebar'

/** A pretend Forge window, drawn like the app: the sidebar, and Home or a project beside it. */
export function AppWindow({
  project,
  view,
  children
}: {
  /** The open project's name, or null on Home. */
  project: string | null
  /** A sidebar row to light. */
  view?: 'connectors'
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <div className="absolute inset-0 flex bg-ink text-[14px] text-paper">
      <TourSidebar project={project} view={view} />
      <div className="relative flex min-w-0 flex-1">{children}</div>
    </div>
  )
}
