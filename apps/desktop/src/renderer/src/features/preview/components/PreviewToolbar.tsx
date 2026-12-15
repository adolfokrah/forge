import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import { Toggle } from '@renderer/components/ui/toggle'
import { previewTab } from '@renderer/queries/preview'
import type { PreviewTab } from '@shared/ipc-types'
import type { PreviewDevice } from '../types'
import { NAV_BUTTON } from '../lib/address-classes'
import { TabAddress } from './TabAddress'
import { SiteAddress } from './SiteAddress'
import { DeviceToggle } from './DeviceToggle'

/**
 * The address bar over the preview (frames: .url): back, forward, reload, the address,
 * Annotate, Phone/Desktop, Stop while the AI drives it, and open in your browser.
 */
export function PreviewToolbar({
  projectId,
  url,
  hidden,
  picking,
  annotating,
  note,
  device,
  aiDriving,
  onReload,
  onAnnotate,
  onDevice,
  onOpenInBrowser,
  onStopAi,
  tab
}: {
  projectId: string
  url: string | null
  hidden: boolean
  picking: boolean
  annotating: boolean
  note: string | null
  device: PreviewDevice
  /** The AI is using the preview right now: Stop shows. */
  aiDriving: boolean
  onReload: () => void
  onAnnotate: () => void
  onDevice: (device: PreviewDevice) => void
  onOpenInBrowser: () => void
  onStopAi: () => void
  /** The tab that shows (null before the preview starts). */
  tab: PreviewTab | null
}): React.JSX.Element {
  return (
    <div className="flex flex-none items-center gap-[10px] px-[10px] pb-2 text-text-faint">
      <div className="flex items-center gap-[2px]">
        <Button
          variant="ghost"
          size="icon"
          title="Back"
          className={NAV_BUTTON}
          disabled={!url || !tab}
          onClick={() => tab && previewTab('back', tab.id)}
        >
          <Icon name="arrow-left" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          title="Forward"
          className={NAV_BUTTON}
          disabled={!url || !tab}
          onClick={() => tab && previewTab('forward', tab.id)}
        >
          <Icon name="arrow-right" />
        </Button>
        {/* The site's tab reloads to its home page; other tabs reload where they are. */}
        <Button
          variant="ghost"
          size="icon"
          title="Reload"
          className={NAV_BUTTON}
          disabled={!url}
          onClick={() => (tab && !tab.site ? previewTab('reload', tab.id) : onReload())}
        >
          <Icon name="refresh" />
        </Button>
      </div>
      {tab && !tab.site ? (
        <TabAddress tab={tab} />
      ) : (
        <SiteAddress
          projectId={projectId}
          url={url}
          active={!!url && !hidden}
          picking={picking}
          drawing={annotating}
          note={note}
        />
      )}
      {aiDriving && (
        <Button
          size="xs"
          title="Forge is using the preview. Stop it."
          className="h-[26px] rounded-full px-3 text-[12px] font-medium"
          onClick={onStopAi}
        >
          <span className="size-[7px] rounded-[1.5px] bg-current" /> Stop
        </Button>
      )}
      {/* Annotate works on the site itself, not on other tabs. */}
      {(!tab || tab.site) && (
        <Toggle
          pressed={annotating}
          onPressedChange={onAnnotate}
          disabled={!url}
          title="Annotate the page"
          className="h-[26px] min-w-0 gap-[6px] rounded-[7px] border border-line px-[9px] text-[12px] font-normal text-paper hover:bg-ink-3 hover:text-paper data-[state=on]:border-transparent data-[state=on]:bg-paper data-[state=on]:text-ink [&_svg:not([class*=size-])]:size-[13px]"
        >
          <Icon name="edit" /> Annotate
        </Toggle>
      )}
      <DeviceToggle device={device} onDevice={onDevice} />
      <Button
        variant="outline"
        size="icon"
        title="Open in your browser"
        className="size-7 rounded-[7px] text-text-faint hover:text-paper [&_svg:not([class*=size-])]:size-[14px]"
        disabled={!url}
        onClick={onOpenInBrowser}
      >
        <Icon name="link-external" />
      </Button>
    </div>
  )
}
