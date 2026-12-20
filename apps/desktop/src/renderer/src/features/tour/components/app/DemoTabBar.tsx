import { Button } from '@renderer/components/ui/button'
import { Icon } from '@renderer/components/ui/Icon'
import { Tabs, TabsList } from '@renderer/components/ui/tabs'
import { NewTabButton } from '@renderer/pages/components/NewTabButton'
import { PaneTab } from '@renderer/pages/components/PaneTab'
import { TabRowDnd } from '@renderer/pages/components/TabRowDnd'
import { ROW_ICON_BUTTON } from '@renderer/pages/lib/pane-classes'
import { NOOP } from '../../lib/noop'
import { rowTabs, type DemoTabId } from '../../lib/demo-tabs'
import { PaneActions } from './PaneActions'

/** The pane's tab row, drawn with the app's own tabs, "+", logs toggle and buttons. */
export function DemoTabBar({
  tab,
  tabs,
  siteTitle
}: {
  tab: DemoTabId
  /** The site tab's name (its page title). */
  siteTitle?: string
  /** The tabs opened so far, in order; the phone page's brings Publish to stores. */
  tabs: DemoTabId[]
}): React.JSX.Element {
  return (
    <div className="flex h-[42px] min-w-0 flex-none items-center gap-2 panel-line border-b border-line-faint px-[10px]">
      <TabRowDnd>
        <Tabs value={tab} className="min-w-0 flex-[0_1_auto] flex-row gap-0 overflow-hidden">
          <TabsList
            variant="line"
            className="h-auto min-w-0 justify-start gap-[2px] overflow-hidden rounded-none p-0 group-data-[orientation=horizontal]/tabs:h-[30px]"
          >
            {rowTabs(tabs, siteTitle).map((t) => (
              <PaneTab
                key={t.id}
                value={t.id}
                tool={!t.browser}
                selected={tab === t.id}
                icon={<Icon name={t.icon} />}
                label={t.label}
                onClose={NOOP}
              />
            ))}
          </TabsList>
        </Tabs>
      </TabRowDnd>
      <NewTabButton
        options={[
          { id: 'browser', icon: 'globe', label: 'Browser tab', group: 'browser', open: NOOP }
        ]}
      />
      <span className="min-w-0 flex-1" />
      <div className="flex flex-none items-center gap-[6px]">
        <Button variant="ghost" size="icon" tabIndex={-1} className={ROW_ICON_BUTTON}>
          <Icon name="terminal" />
        </Button>
        <PaneActions motion={tab === 'motion'} phone={tabs.includes('phone')} />
      </div>
    </div>
  )
}
