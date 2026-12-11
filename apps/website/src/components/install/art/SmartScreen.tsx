/** Windows' "Windows protected your PC" box, as people will see it. */
export function SmartScreen(): React.JSX.Element {
  return (
    <div className="w-[270px] overflow-hidden rounded-lg border border-[#1f3a5f] bg-[#0b1626] text-left text-[11.5px]">
      <div className="bg-[#0f2744] px-3 py-2.5 text-[13.5px] text-[#e6eefb]">
        Windows protected your PC
      </div>
      <div className="px-3 py-2 leading-snug text-[#aab8cc]">
        Microsoft Defender SmartScreen prevented an unrecognized app from starting.{' '}
        <u className="text-[#7fb2ff]">More info</u>
      </div>
      <div className="flex justify-end gap-1.5 px-3 pt-0.5 pb-3">
        <span className="rounded border border-[#2a5ea8] bg-[#2a5ea8] px-3 py-1 text-[#e6eefb]">
          Run anyway
        </span>
        <span className="rounded border border-[#33507a] px-3 py-1 text-[#e6eefb]">Don’t run</span>
      </div>
    </div>
  )
}
