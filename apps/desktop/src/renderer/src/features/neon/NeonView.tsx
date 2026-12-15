import { useId } from 'react'
import { TabList, TabPanel } from '@renderer/components/ui/SegmentedTabs'
import { DatabaseView } from '@renderer/features/database/DatabaseView'
import { FilesView } from './FilesView'
import { AccountsView } from './AccountsView'
import { SECTIONS } from './lib/constants'
import { useNeonView } from './hooks/useNeonView'

/** Everything the site keeps in Neon, one section at a time. */
export function NeonView({ projectId }: { projectId: string }): React.JSX.Element {
  const { section, setSection } = useNeonView()
  const id = useId()
  return (
    <div className="neon-view">
      <div className="neon-tabs">
        <TabList
          id={id}
          items={SECTIONS}
          value={section}
          onChange={setSection}
          label="Database sections"
        />
      </div>
      <TabPanel id={id} tab={section} className="neon-body">
        {section === 'database' ? (
          <DatabaseView projectId={projectId} />
        ) : section === 'files' ? (
          <FilesView projectId={projectId} />
        ) : (
          <AccountsView projectId={projectId} />
        )}
      </TabPanel>
    </div>
  )
}
