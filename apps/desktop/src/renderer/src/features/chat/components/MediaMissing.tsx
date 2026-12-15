import { ImageBroken as ImageOff } from '@phosphor-icons/react'

/** In place of an image, video or sound that can't be shown any more. */
export function MediaMissing({ label }: { label: string }): React.JSX.Element {
  return (
    <span className="flex items-center gap-[8px] rounded-[10px] border border-line bg-ink-2 px-[10px] py-[8px] text-[13px] text-text-faint">
      <ImageOff className="size-[14px] flex-none" />
      {label}
    </span>
  )
}
