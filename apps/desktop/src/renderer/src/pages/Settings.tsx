import { ProjectSettingsView } from '@renderer/features/settings/ProjectSettingsView'
import { SectionBody } from '@renderer/features/settings/components/SectionBody'
import { SettingsNav } from '@renderer/features/settings/components/SettingsNav'
import { useSearchShortcut } from '@renderer/features/settings/hooks/useSearchShortcut'
import { useSettingsPage } from '@renderer/features/settings/hooks/useSettingsPage'
import type { Section } from '@renderer/features/settings/lib/settings-sections'

// The one Settings screen. While a project is open, its own settings (secrets, skills,
// notes, permissions) come first, then Forge's. Connectors are set per project, in each
// project's Connectors tab, so they aren't here.

/** The Settings screen: the sidebar, and the open page's sections (or the search's matches). */
export function SettingsPage(): React.JSX.Element {
  const { search } = useSearchShortcut()
  const {
    query,
    setQuery,
    main,
    admin,
    inProject,
    current,
    searching,
    projectShown,
    forgeShown,
    adminShown,
    billingShown,
    go
  } = useSettingsPage()

  const sections = (list: Section[], billing = false): React.JSX.Element[] =>
    list.map((s) => (
      <div key={s.id} className="set-section" data-section={s.id}>
        <h3>{billing ? `Billing › ${s.title}` : s.title}</h3>
        <SectionBody id={s.id} />
      </div>
    ))
  const pageTitle = (title: string): React.JSX.Element | null =>
    searching ? <div className="settings-page-title">{title}</div> : null

  return (
    <div className="settings">
      <SettingsNav
        search={search}
        query={query}
        setQuery={setQuery}
        searching={searching}
        current={current}
        inProject={!!inProject}
        admin={admin}
        go={go}
      />
      <div className="settings-main" ref={main}>
        {inProject && projectShown.length > 0 && (
          <>
            {pageTitle(`Website · ${inProject.name}`)}
            <ProjectSettingsView projectId={inProject.id} shown={projectShown.map((s) => s.id)} />
          </>
        )}
        {forgeShown.length > 0 && (
          <>
            {pageTitle('Forge')}
            {sections(forgeShown)}
          </>
        )}
        {adminShown.length > 0 && sections(adminShown)}
        {billingShown.length > 0 && (
          <>
            {pageTitle('Billing')}
            {sections(billingShown, true)}
          </>
        )}
        {!projectShown.length &&
          !forgeShown.length &&
          !billingShown.length &&
          !adminShown.length && <p className="muted">No settings match “{query.trim()}”.</p>}
      </div>
    </div>
  )
}
