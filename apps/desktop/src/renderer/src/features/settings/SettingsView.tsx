import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup
} from '@renderer/components/ui/resizable'
import { usePanelLayout } from '@renderer/hooks/usePanelLayout'
import { SettingsNav } from './components/nav/SettingsNav'
import { SearchResults } from './components/SearchResults'
import { SectionPage } from './components/SectionPage'
import { useSettingsPage } from './hooks/useSettingsPage'
import { useSettingsSearch } from './hooks/useSettingsSearch'

/**
 * The Settings screen: the nav (Forge, the open project, Billing) beside one page per
 * section, or every page the search matches.
 */
export function SettingsView(): React.JSX.Element {
  const { search, query, setQuery, clear, onKeyDown } = useSettingsSearch()
  const { groups, current, results, project, go } = useSettingsPage(query, clear)
  const layout = usePanelLayout('settings')
  return (
    <div className="relative flex h-full min-h-0 w-full min-w-0 bg-ink text-[14px] leading-[1.6] text-paper">
      <div className="app-drag absolute inset-x-0 top-0 h-[14px]" />
      <ResizablePanelGroup orientation="horizontal" className="min-h-0" {...layout}>
        <ResizablePanel id="nav" defaultSize={220} minSize={180} maxSize={360}>
          <SettingsNav
            searchRef={search}
            query={query}
            setQuery={setQuery}
            onSearchKeyDown={onKeyDown}
            groups={groups}
            current={results ? null : current}
            project={project}
            go={go}
          />
        </ResizablePanel>
        <ResizableHandle />
        <ResizablePanel id="page" minSize={420}>
          <section
            key={results ? 'search' : current}
            aria-label="Settings page"
            className="h-full min-w-0 overflow-y-auto"
          >
            <div className="mx-auto w-full max-w-[1040px] px-[44px] py-[30px]">
              {results ? (
                <SearchResults results={results} query={query} project={project} />
              ) : (
                <SectionPage id={current} project={project} />
              )}
            </div>
          </section>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  )
}
