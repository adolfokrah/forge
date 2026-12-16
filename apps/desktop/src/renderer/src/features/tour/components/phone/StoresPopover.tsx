import { AppleLogo, GooglePlayLogo } from '@phosphor-icons/react'
import { cn } from '@renderer/lib/cn'

/** "Publish to stores" opened: the app goes to the App Store and Google Play. */
export function StoresPopover({ shown }: { shown: boolean }): React.JSX.Element {
  return (
    <div
      className={cn(
        'tour-in absolute top-[44px] right-[108px] z-50 w-[300px] rounded-[12px] border border-line bg-ink-2 p-3.5 text-[13px] shadow-[0_10px_30px_rgba(0,0,0,0.45)]',
        shown && 'on',
        !shown && 'tour-gone'
      )}
    >
      <b className="block text-[14px] font-medium text-paper">Release your app</b>
      <small className="mb-3 block text-[12.5px] text-text-faint">
        Forge builds it and sends it for review.
      </small>
      <div className="flex gap-2">
        <span className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[8px] border border-line py-2 text-paper">
          <AppleLogo className="size-4" weight="fill" /> App Store
        </span>
        <span className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[8px] border border-line py-2 text-paper">
          <GooglePlayLogo className="size-4" weight="fill" /> Google Play
        </span>
      </div>
    </div>
  )
}
