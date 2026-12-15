import type { ConnectorInfo } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@renderer/components/ui/tabs'
import { DetailOverview } from '@renderer/features/connectors/components/DetailOverview'
import { FeaturesTab } from '@renderer/features/connectors/components/FeaturesTab'
import { Mark } from '@renderer/features/connectors/components/Mark'
import { DETAIL_TAB } from '@renderer/features/connectors/lib/classes'
import type { CxTab } from '../../lib/connectors-scene'
import { NOOP } from '../../lib/demo-connectors'
import { CxSignIn } from './CxSignIn'

/** A connector's detail panel as the Connectors page draws it, with the clip's tab open. */
export function CxDetail({
  c,
  tab,
  signingIn
}: {
  c: ConnectorInfo
  tab: CxTab
  signingIn: boolean
}): React.JSX.Element {
  const link = c.links[0]
  return (
    <aside
      data-tour="cx-detail"
      className="flex min-h-0 flex-col overflow-hidden border-l border-line bg-ink-2 px-5 py-[22px]"
    >
      <div className="flex items-center gap-3">
        <Mark c={c} large />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-[16px] leading-[1.45] font-medium text-paper">{c.name}</h2>
          <small className="block text-[13px] text-text-faint">
            {c.added ? 'Added to this project' : `${c.publisher} · ${c.category}`}
          </small>
        </div>
        <Icon name="close" className="size-3 text-text-faint" />
      </div>
      <p className="mt-[14px] mb-4 line-clamp-3 text-[14px] leading-[1.6] text-text-muted">
        {c.description}
      </p>
      <Tabs value={tab} className="min-h-0 flex-1 gap-0">
        <TabsList className="mb-[14px] h-auto w-full gap-[2px] rounded-[9px] border border-line bg-ink p-[3px] group-data-[orientation=horizontal]/tabs:h-auto">
          <TabsTrigger value="overview" data-tour="cx-tab-overview" className={DETAIL_TAB}>
            Overview
          </TabsTrigger>
          <TabsTrigger value="features" data-tour="cx-tab-features" className={DETAIL_TAB}>
            Features
          </TabsTrigger>
          <TabsTrigger value="settings" data-tour="cx-tab-settings" className={DETAIL_TAB}>
            Settings
          </TabsTrigger>
        </TabsList>
        <TabsContent value="overview" data-tour="cx-overview">
          <DetailOverview c={c} signIn={`Your ${c.name} account`} requires={[]} setDraft={NOOP} />
        </TabsContent>
        <TabsContent value="features">
          <FeaturesTab c={c} />
        </TabsContent>
        <TabsContent value="settings" className="text-[13.5px] text-text-muted">
          <CxSignIn c={c} busy={signingIn} />
        </TabsContent>
      </Tabs>
      <div className="mt-auto flex items-center justify-between gap-3 pt-[14px]">
        {link ? (
          <Button variant="outline" size="sm" tabIndex={-1}>
            Open in {link.label} ↗
          </Button>
        ) : (
          <span />
        )}
        {c.added ? (
          <Button variant="ghost" size="sm" tabIndex={-1} className="px-2 text-text-faint">
            Remove
          </Button>
        ) : (
          <Button size="sm" tabIndex={-1} data-tour="cx-add">
            Add to project
          </Button>
        )}
      </div>
    </aside>
  )
}
