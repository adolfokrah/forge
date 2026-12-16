import { CheckCircle, CaretRight as ChevronRight } from '@phosphor-icons/react'
import { PaneMenuTrigger } from '@renderer/components/menu/PaneMenuTrigger'
import { BrandIcon } from '@renderer/components/ui/BrandIcon'
import { Button } from '@renderer/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@renderer/components/ui/popover'
import { useStoreRelease } from '../hooks/useStoreRelease'
import { RELEASE_ASKS, STORE_ACCOUNTS } from '../lib/release'

/**
 * Publish to stores, in a mobile app's tab row (in place of Publish): connect Expo, the store
 * accounts, then ask the AI to build a test version or release to the App Store or Google Play.
 */
export function StoresButton({ projectId }: { projectId: string }): React.JSX.Element {
  const r = useStoreRelease(projectId)
  return (
    <Popover open={r.open} onOpenChange={r.setOpen}>
      <PopoverTrigger asChild>
        <PaneMenuTrigger solid icon="device-mobile" label="Publish to stores" />
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={8} className="w-[340px] gap-0 p-0">
        <div className="border-b border-line px-[14px] pt-[12px] pb-[10px]">
          <b className="block text-[14px] font-medium text-paper">Release your app</b>
          <small className="block text-[12.5px] text-text-faint">
            To the App Store and Google Play, built in the cloud.
          </small>
        </div>
        <ol className="flex flex-col gap-3 p-[14px] text-[13px]">
          <li className="flex flex-col gap-1.5">
            <span className="font-medium text-paper">1. Connect Expo</span>
            {r.expoReady ? (
              <span className="flex items-center gap-1.5 text-text-muted">
                <CheckCircle weight="fill" className="size-4 text-brand" /> Connected
              </span>
            ) : (
              <>
                <span className="text-text-muted">
                  Expo builds your app for the stores. A free account and a token is all it needs.
                </span>
                <Button size="sm" className="h-8 w-fit text-[13px]" onClick={r.connectExpo}>
                  Connect Expo
                </Button>
              </>
            )}
          </li>
          <li className="flex flex-col gap-1.5">
            <span className="font-medium text-paper">2. Your store accounts</span>
            {STORE_ACCOUNTS.map((a) => (
              <button
                key={a.name}
                type="button"
                onClick={() => r.openStore(a.url)}
                className="flex items-center justify-between rounded-[8px] border border-line bg-ink px-2.5 py-2 text-left hover:border-text-faint"
              >
                <span className="flex items-center gap-2.5">
                  <span className="text-paper">
                    <BrandIcon family={a.icon} size={20} />
                  </span>
                  <span>
                    <span className="block text-paper">{a.name}</span>
                    <span className="block text-[12px] text-text-faint">{a.note}</span>
                  </span>
                </span>
                <ChevronRight className="size-3 text-text-faint" />
              </button>
            ))}
          </li>
          <li className="flex flex-col gap-1.5">
            <span className="font-medium text-paper">3. Ask the AI</span>
            {RELEASE_ASKS.map((a) => (
              <button
                key={a.label}
                type="button"
                disabled={!r.expoReady}
                onClick={() => r.ask(a.prompt)}
                className="flex items-center justify-between rounded-[8px] border border-line bg-ink px-2.5 py-2 text-left enabled:hover:border-text-faint disabled:opacity-50"
              >
                <span>
                  <span className="block text-paper">{a.label}</span>
                  <span className="block text-[12px] text-text-faint">{a.detail}</span>
                </span>
                <ChevronRight className="size-3 text-text-faint" />
              </button>
            ))}
          </li>
        </ol>
      </PopoverContent>
    </Popover>
  )
}
