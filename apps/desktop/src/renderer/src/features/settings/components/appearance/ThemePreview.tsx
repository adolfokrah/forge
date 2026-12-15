import { cn } from '@renderer/lib/cn'

/** A tiny Forge window in one theme: the sidebar, a chat bubble and a few lines of text. */
export function ThemePreview({ mode }: { mode: 'dark' | 'light' }): React.JSX.Element {
  const dark = mode === 'dark'
  const line = dark ? 'bg-white/20' : 'bg-black/15'
  return (
    <span
      aria-hidden
      className={cn('flex size-full', dark ? 'bg-[#070708]' : 'bg-[var(--swatch-light)]')}
    >
      <span
        className={cn(
          'flex w-[30%] flex-col gap-[5px] p-[7px]',
          dark ? 'bg-[#111114]' : 'bg-[#f1f1f3]'
        )}
      >
        <i className="h-[5px] w-[70%] rounded-full bg-brand" />
        <i className={cn('h-[4px] w-[85%] rounded-full', line)} />
        <i className={cn('h-[4px] w-[60%] rounded-full', line)} />
        <i className={cn('h-[4px] w-[75%] rounded-full', line)} />
      </span>
      <span className="flex flex-1 flex-col gap-[6px] p-[9px]">
        <i
          className={cn(
            'ml-auto h-[10px] w-[45%] rounded-[5px]',
            dark ? 'bg-[#1f1f24]' : 'bg-[#e6e6ea]'
          )}
        />
        <i className={cn('h-[4px] w-[90%] rounded-full', line)} />
        <i className={cn('h-[4px] w-[70%] rounded-full', line)} />
        <i
          className={cn(
            'mt-auto h-[12px] w-full rounded-[5px] border',
            dark ? 'border-white/15 bg-[#15151a]' : 'border-black/10 bg-white'
          )}
        />
      </span>
    </span>
  )
}
