import type { ChangeBase, FileChange } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@renderer/components/ui/select'
import { Toggle } from '@renderer/components/ui/toggle'

/**
 * The line under the editor (frames split-code: .ef): the language, that it's read-only,
 * and what the change marks compare with, with the side-by-side changes switch.
 */
export function CodeFooter({
  language,
  base,
  setBase,
  status,
  compareWith,
  showDiff,
  setShowDiff
}: {
  language: string
  base: ChangeBase
  setBase: (base: ChangeBase) => void
  status: FileChange['status'] | undefined
  compareWith: { text: string | null } | null
  showDiff: boolean
  setShowDiff: (update: (v: boolean) => boolean) => void
}): React.JSX.Element {
  return (
    <div className="flex h-7 flex-none items-center gap-4 border-t border-line px-3 text-[12.5px] text-text-faint">
      <span className="whitespace-nowrap">{language}</span>
      <span className="truncate">Read only · ask in the chat to change it</span>
      <span className="ml-auto flex items-center gap-1">
        <Select value={base} onValueChange={(v) => setBase(v as ChangeBase)}>
          <SelectTrigger
            size="sm"
            title="What the change marks compare with"
            className="h-[22px] gap-1 border-0 bg-transparent px-[6px] text-[12.5px] text-text-faint data-[size=sm]:h-[22px] [&_svg:not([class*=size-])]:size-3"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="end">
            <SelectItem value="reply">Changes since the last AI reply</SelectItem>
            <SelectItem value="saved">Changes since the last saved version</SelectItem>
          </SelectContent>
        </Select>
        <Toggle
          pressed={showDiff}
          onPressedChange={() => setShowDiff((v) => !v)}
          disabled={!status || !compareWith}
          title={status ? 'Compare this file side by side' : 'This file has no changes'}
          className="h-[22px] min-w-0 gap-1 rounded-[6px] px-[6px] text-[12.5px] font-normal text-text-faint hover:bg-ink-3 hover:text-paper data-[state=on]:bg-ink-3 data-[state=on]:text-paper [&_svg:not([class*=size-])]:size-3"
        >
          <Icon name="diff" /> Side by side
        </Toggle>
      </span>
    </div>
  )
}
