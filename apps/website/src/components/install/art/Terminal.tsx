/** A terminal with the two commands that make the AppImage runnable and open it. */
export function Terminal(): React.JSX.Element {
  return (
    <div className="w-[290px] overflow-hidden rounded-[10px] border border-[#2a2a2a] bg-[#0c0c0c] text-left">
      <div className="relative flex items-center justify-center border-b border-[#1e1e1e] bg-[#141414] py-[7px] text-[11px] text-faint">
        Terminal
        <b className="absolute right-2 flex gap-[5px]">
          <i className="size-[9px] rounded-full bg-[#333]" />
          <i className="size-[9px] rounded-full bg-[#333]" />
          <i className="size-[9px] rounded-full bg-[#333]" />
        </b>
      </div>
      <pre className="m-0 p-3 font-mono text-[11.5px] leading-relaxed whitespace-pre-wrap text-[#cfcfcf]">
        <span className="text-[#7fd28f]">~$</span> chmod +x Downloads/Forge-*.AppImage{'\n'}
        <span className="text-[#7fd28f]">~$</span> Downloads/Forge-*.AppImage{' '}
        <span className="term-caret" />
      </pre>
    </div>
  )
}
