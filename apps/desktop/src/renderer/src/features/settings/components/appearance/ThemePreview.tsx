import type { ThemeArt } from '../../lib/appearance'

/** A tiny Forge window in one theme: the sidebar, a chat bubble and a few lines of text. */
export function ThemePreview({ art }: { art: ThemeArt }): React.JSX.Element {
  const line = { background: art.text }
  return (
    <span aria-hidden className="flex size-full" style={{ background: art.page }}>
      <span className="flex w-[30%] flex-col gap-[5px] p-[7px]" style={{ background: art.side }}>
        <i className="h-[5px] w-[70%] rounded-full" style={{ background: art.brand }} />
        <i className="h-[4px] w-[85%] rounded-full" style={line} />
        <i className="h-[4px] w-[60%] rounded-full" style={line} />
        <i className="h-[4px] w-[75%] rounded-full" style={line} />
      </span>
      <span className="flex flex-1 flex-col gap-[6px] p-[9px]">
        <i className="ml-auto h-[10px] w-[45%] rounded-[5px]" style={{ background: art.bubble }} />
        <i className="h-[4px] w-[90%] rounded-full" style={line} />
        <i className="h-[4px] w-[70%] rounded-full" style={line} />
        <i
          className="mt-auto h-[12px] w-full rounded-[5px] border"
          style={{ background: art.box, borderColor: art.boxLine }}
        />
      </span>
    </span>
  )
}
