import { ICON } from './icon'

/** The Start menu search finding Forge. */
export function StartSearch(): React.JSX.Element {
  return (
    <div className="w-[270px] rounded-[10px] border border-[#2a2a2a] bg-[#121212] p-3 text-left">
      <div className="flex items-center gap-2 rounded-md border-b-2 border-brand bg-[#1b1b1b] px-2.5 py-2 text-[12.5px]">
        <span className="text-faint">⌕</span> forge
      </div>
      <p className="mx-0.5 mt-3 mb-1.5 text-[11px] text-faint">Best match</p>
      <div className="flex items-center gap-2.5 rounded-lg bg-[#1d3b5e] p-2.5 text-[13px] text-white">
        <img src={ICON} alt="" className="size-[30px] rounded-[7px]" />
        <span>
          Forge
          <small className="block text-[11px] text-[#a9c3e6]">App</small>
        </span>
      </div>
    </div>
  )
}
