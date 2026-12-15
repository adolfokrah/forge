import { ArrowUpRight } from 'lucide-react'
import type { ConnectorInfo } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@renderer/components/ui/tabs'
import { useConnectorDetail, type DetailTab } from '../hooks/useConnectorDetail'
import { DETAIL_TAB } from '../lib/classes'
import { DetailOverview } from './DetailOverview'
import { FeaturesTab } from './FeaturesTab'
import { FinishSetupNotice } from './FinishSetupNotice'
import { Mark } from './Mark'
import { Setup } from './Setup'

/**
 * A connector's detail panel (frames: .det): what it is, Overview / Features / Settings
 * (keys and sign-in), then open its site, and add or remove it.
 */
export function Detail({
  projectId,
  c,
  all,
  onChange,
  onClose
}: {
  projectId: string
  c: ConnectorInfo
  all: ConnectorInfo[]
  onChange: (list?: ConnectorInfo[]) => void
  onClose: () => void
}): React.JSX.Element {
  const { tab, setTab, setDraft, requires, signIn, act, openLink, setupNeeded } =
    useConnectorDetail({
      projectId,
      c,
      all,
      onChange
    })
  const link = c.links[0]

  return (
    <aside
      data-testid="connector-detail"
      className="flex h-full min-h-0 flex-col overflow-y-auto bg-ink-2 px-5 py-[22px]"
    >
      <div className="app-drag flex items-center gap-3 pr-(--window-controls)">
        <Mark c={c} large />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-[16px] leading-[1.45] font-medium text-paper">{c.name}</h2>
          <small className="block text-[13px] text-text-faint">
            {c.added ? 'Added to this project' : `${c.publisher} · ${c.category}`}
          </small>
        </div>
        <Button
          variant="ghost"
          size="icon-xs"
          title="Close"
          aria-label="Close"
          className="text-text-faint"
          onClick={onClose}
        >
          <Icon name="close" />
        </Button>
      </div>
      <p className="mt-[14px] mb-4 text-[14px] leading-[1.6] text-text-muted">{c.description}</p>
      <Tabs value={tab} onValueChange={(v) => setTab(v as DetailTab)} className="gap-0">
        <TabsList className="mb-[14px] h-auto w-full gap-[2px] rounded-[9px] border border-line bg-ink p-[3px] group-data-[orientation=horizontal]/tabs:h-auto">
          <TabsTrigger value="overview" className={DETAIL_TAB}>
            Overview
          </TabsTrigger>
          <TabsTrigger value="features" className={DETAIL_TAB}>
            Features
          </TabsTrigger>
          <TabsTrigger value="settings" className={DETAIL_TAB}>
            Settings
            {setupNeeded && (
              <span
                aria-label="Needs setting up"
                className="size-[6px] rounded-full bg-git-modified-fg"
              />
            )}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="overview">
          {setupNeeded && <FinishSetupNotice name={c.name} onFinish={() => setTab('settings')} />}
          <DetailOverview c={c} signIn={signIn} requires={requires} setDraft={setDraft} />
        </TabsContent>
        <TabsContent value="features">
          <FeaturesTab c={c} openLink={openLink} />
        </TabsContent>
        <TabsContent value="settings" className="text-[13.5px] text-text-muted">
          {c.added ? (
            c.account || c.oauth || c.secrets.length > 0 ? (
              <Setup projectId={projectId} c={c} onChange={onChange} />
            ) : (
              'Nothing to set up. Ask for it in the chat.'
            )
          ) : (
            `Add ${c.name} to the project to set it up.`
          )}
        </TabsContent>
      </Tabs>
      <div className="mt-auto flex items-center justify-between gap-3 pt-[14px]">
        {link ? (
          <Button variant="outline" size="sm" onClick={() => void openLink(c.id, link.url)}>
            Open in {link.label} <ArrowUpRight className="size-[14px]" strokeWidth={1.8} />
          </Button>
        ) : (
          <span />
        )}
        {c.added ? (
          <Button
            variant="ghost"
            size="sm"
            className="px-2 text-text-faint"
            onClick={() => act(false)}
          >
            Remove
          </Button>
        ) : (
          <Button size="sm" onClick={() => act(true)}>
            Add to project
          </Button>
        )}
      </div>
    </aside>
  )
}
