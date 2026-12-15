import { Spinner } from '@renderer/components/ui/spinner'

/** A step Forge is working on, with a spinner (frames: .chk): records being checked, https coming. */
export function CheckingCard({
  title = 'Checking your records…',
  detail = 'Usually a few minutes; sometimes up to a day. You can close this and look again later.'
}: {
  title?: string
  detail?: string
}): React.JSX.Element {
  return (
    <div className="ml-[34px] flex gap-[10px] rounded-[10px] bg-ink-3 px-3 py-[10px]">
      <Spinner className="mt-[2px] size-[14px] flex-none text-paper" />
      <div>
        <b className="block text-[13.5px] font-medium">{title}</b>
        <small className="text-[12.5px] leading-[1.5] text-text-faint">{detail}</small>
      </div>
    </div>
  )
}
