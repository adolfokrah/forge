import { Icon } from '@renderer/components/ui/Icon'
import { IconButton } from '@renderer/components/ui/WorkbenchButton'
import { cn } from '@renderer/lib/cn'
import { addressText } from '../lib/preview-text'
import type { PreviewDevice } from '../types'
import { PagePicker } from '../PagePicker'
import { previewTab } from '@renderer/queries/preview'
import type { PreviewTab } from '@shared/ipc-types'
import { TabAddress } from './TabAddress'

/** The bar over the preview: reload, address and page, Select, Draw, device and open. */
export function PreviewToolbar({
  projectId,
  url,
  hidden,
  picking,
  drawing,
  note,
  device,
  onReload,
  onPick,
  onToggleDrawing,
  onDevice,
  onOpenInBrowser,
  tab
}: {
  projectId: string
  url: string | null
  hidden: boolean
  picking: boolean
  drawing: boolean
  note: string | null
  device: PreviewDevice
  onReload: () => void
  onPick: () => void
  onToggleDrawing: () => void
  onDevice: (device: PreviewDevice) => void
  onOpenInBrowser: () => void
  /** The tab that shows (null before the preview starts). */
  tab: PreviewTab | null
}): React.JSX.Element {
  return (
    <div className="preview-toolbar">
      <IconButton
        title="Back"
        disabled={!url || !tab}
        onClick={() => tab && previewTab('back', tab.id)}
      >
        <Icon name="arrow-left" />
      </IconButton>
      <IconButton
        title="Forward"
        disabled={!url || !tab}
        onClick={() => tab && previewTab('forward', tab.id)}
      >
        <Icon name="arrow-right" />
      </IconButton>
      {/* The site's tab reloads to its home page; other tabs reload where they are. */}
      <IconButton
        title="Reload"
        disabled={!url}
        onClick={() => (tab && !tab.site ? previewTab('reload', tab.id) : onReload())}
      >
        <Icon name="refresh" />
      </IconButton>
      {tab && !tab.site ? (
        <TabAddress tab={tab} />
      ) : (
        <div className="url-bar">
          <Icon name={picking ? 'inspect' : 'eye'} />
          <span className="url-text">{addressText(picking, drawing, note)}</span>
          <PagePicker projectId={projectId} active={!!url && !hidden} />
        </div>
      )}
      {/* Select and Draw work on the site itself, not on other tabs. */}
      {(!tab || tab.site) && (
        <>
          <IconButton
            title="Select parts of the page to change (click as many as you like)"
            className={cn(picking && 'on')}
            disabled={!url}
            onClick={onPick}
          >
            <Icon name="inspect" />
          </IconButton>
          <IconButton
            title="Draw on the page to show what to change"
            className={cn(drawing && 'on')}
            disabled={!url || !!picking}
            onClick={onToggleDrawing}
          >
            <Icon name="edit" />
          </IconButton>
        </>
      )}
      <div className="seg">
        <button
          type="button"
          className={device === 'desktop' ? 'on' : ''}
          title="Desktop"
          onClick={() => onDevice('desktop')}
        >
          <Icon name="device-desktop" />
        </button>
        <button
          type="button"
          className={device === 'mobile' ? 'on' : ''}
          title="Phone"
          onClick={() => onDevice('mobile')}
        >
          <Icon name="device-mobile" />
        </button>
      </div>
      <IconButton title="Open this page in your browser" disabled={!url} onClick={onOpenInBrowser}>
        <Icon name="link-external" />
      </IconButton>
    </div>
  )
}
