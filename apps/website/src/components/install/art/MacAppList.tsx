import { ICON } from './icon'

/** A Finder-style list of apps with Forge picked. */
export function MacAppList(): React.JSX.Element {
  return (
    <div className="w-[250px] overflow-hidden rounded-[10px] border border-[#2a2a2a] bg-[#111] text-[13px]">
      <div className="flex items-center gap-1.5 border-b border-[#222] px-2.5 py-[7px] text-[11.5px] text-faint">
        <b className="size-2 rounded-full bg-[#333]" />
        <b className="size-2 rounded-full bg-[#333]" />
        <b className="size-2 rounded-full bg-[#333]" />
        &nbsp;Applications
      </div>
      {['Calendar', 'Notes', 'Forge', 'Safari', 'Terminal'].map((n) =>
        n === 'Forge' ? (
          <div key={n} className="flex items-center gap-2.5 bg-[#1d3b5e] px-3 py-[7px] text-white">
            <img src={ICON} alt="" className="size-[18px] rounded-[5px]" />
            Forge
          </div>
        ) : (
          <div key={n} className="flex items-center gap-2.5 px-3 py-[7px] text-muted">
            <i className="size-[18px] rounded-[5px] bg-[#2a2a2a]" />
            {n}
          </div>
        )
      )}
    </div>
  )
}
