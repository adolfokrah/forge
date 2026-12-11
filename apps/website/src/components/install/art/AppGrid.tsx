import { ICON } from './icon'

/** An apps grid with Forge in it. */
export function AppGrid(): React.JSX.Element {
  return (
    <div className="grid grid-cols-4 gap-x-[22px] gap-y-4 rounded-[14px] border border-[#2a2a2a] bg-[#111] px-[22px] py-[18px]">
      {Array.from({ length: 5 }, (_, i) => (
        <i key={i} className="size-11 rounded-xl bg-[#222]" />
      ))}
      <span className="grid justify-items-center gap-1 text-[10.5px]">
        <img src={ICON} alt="" className="size-11 rounded-xl shadow-[0_0_0_2px_#3b9bff]" />
        Forge
      </span>
      <i className="size-11 rounded-xl bg-[#222]" />
      <i className="size-11 rounded-xl bg-[#222]" />
    </div>
  )
}
