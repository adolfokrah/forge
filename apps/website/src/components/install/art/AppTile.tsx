import { ICON } from './icon'

/** The Forge app icon on a raised tile, with an optional tag (EXE) and a label under it. */
export function AppTile({ label, tag }: { label?: string; tag?: string }): React.JSX.Element {
  return (
    <div className="grid justify-items-center">
      <span className="relative grid size-[84px] place-items-center rounded-[20px] border border-[#2c2c2c] bg-gradient-to-b from-[#1f1f1f] to-[#121212] shadow-[0_18px_40px_-18px_#000]">
        <img src={ICON} alt="" width={64} height={64} className="size-16 rounded-[14px]" />
        {tag && (
          <em className="absolute -right-2.5 -bottom-1.5 rounded-[5px] border border-[#3a3a3a] bg-[#2a2a2a] px-1.5 py-0.5 text-[10px] font-semibold tracking-wide not-italic">
            {tag}
          </em>
        )}
      </span>
      {label && <p className="mt-2.5 text-center text-[12.5px] text-muted">{label}</p>}
    </div>
  )
}
