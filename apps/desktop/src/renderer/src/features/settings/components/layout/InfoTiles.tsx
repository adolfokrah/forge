import type { Icon as PhosphorIcon } from '@phosphor-icons/react'
import { IconTile } from './IconTile'

/** A row of small cards that explain a page at a glance: an icon, a title and a line each. */
export function InfoTiles({
  tiles
}: {
  tiles: { icon: PhosphorIcon; title: string; text: React.ReactNode }[]
}): React.JSX.Element {
  return (
    <ul className="mb-[18px] grid grid-cols-3 gap-2">
      {tiles.map((t) => (
        <li
          key={t.title}
          className="flex flex-col gap-2 rounded-[12px] border border-line bg-ink-2 p-[14px]"
        >
          <IconTile icon={t.icon} />
          <b className="text-[13.5px] leading-[1.4] font-medium text-paper">{t.title}</b>
          <span className="text-[12.5px] leading-[1.5] text-text-faint">{t.text}</span>
        </li>
      ))}
    </ul>
  )
}
