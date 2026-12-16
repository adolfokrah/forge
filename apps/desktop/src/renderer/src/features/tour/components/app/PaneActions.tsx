import { PaneMenuTrigger } from '@renderer/components/menu/PaneMenuTrigger'
import { Button } from '@renderer/components/ui/button'
import { Icon } from '@renderer/components/ui/Icon'

/**
 * The buttons at the right of the tab row, as the app draws them: New video and Export
 * while Motion shows; otherwise Save, Publish to stores (with a mobile app) and Publish.
 */
export function PaneActions({
  motion,
  phone
}: {
  motion: boolean
  phone: boolean
}): React.JSX.Element {
  if (motion)
    return (
      <>
        <Button
          variant="outline"
          tabIndex={-1}
          className="h-7 gap-[6px] rounded-[8px] px-[10px] text-[13.5px] font-normal [&_svg:not([class*=size-])]:size-[14px]"
        >
          <Icon name="add" /> New video
        </Button>
        <PaneMenuTrigger solid icon="film" label="Export" tabIndex={-1} />
      </>
    )
  return (
    <>
      <PaneMenuTrigger icon="github" label="Save" tabIndex={-1} />
      {phone && (
        <span data-tour="stores">
          <PaneMenuTrigger solid icon="device-mobile" label="Publish to stores" tabIndex={-1} />
        </span>
      )}
      <PaneMenuTrigger solid icon="globe" label="Publish" chevron={false} tabIndex={-1} />
    </>
  )
}
