import { Spinner } from '@renderer/components/ui/spinner'

/** "Checking your records…" under the records table (frames: .chk). */
export function CheckingCard(): React.JSX.Element {
  return (
    <div className="ml-[34px] flex gap-[10px] rounded-[10px] bg-ink-3 px-3 py-[10px]">
      <Spinner className="mt-[2px] size-[14px] flex-none text-paper" />
      <div>
        <b className="block text-[13.5px] font-medium">Checking your records…</b>
        <small className="text-[12.5px] leading-[1.5] text-text-faint">
          Usually a few minutes; sometimes up to a day. You can close this and look again later.
        </small>
      </div>
    </div>
  )
}
