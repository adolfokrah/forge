import type { MotionVideo } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@renderer/components/ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@renderer/components/ui/select'
import { FILE_MANAGER } from '@renderer/lib/osWords'

/** Above the video: which video is open, and its Rename, Show and Delete (New video and Export sit in the tab row). */
export function MotionBar({
  videos,
  current,
  onSelect,
  onRename,
  onReveal,
  onDelete
}: {
  videos: MotionVideo[]
  current: MotionVideo | null
  onSelect: (id: string) => void
  onRename: () => void
  onReveal: () => void
  onDelete: () => void
}): React.JSX.Element {
  return (
    <div className="flex h-10 shrink-0 items-center gap-1.5 border-b border-line bg-ink-2 px-2">
      <Select value={current?.id ?? ''} onValueChange={onSelect}>
        <SelectTrigger
          size="sm"
          className="h-7 max-w-[280px] border-0 bg-transparent text-[13px] shadow-none"
          aria-label="Video"
        >
          <Icon name="film" className="text-text-faint" />
          <SelectValue placeholder="Choose a video" />
        </SelectTrigger>
        <SelectContent>
          {videos.map((v) => (
            <SelectItem key={v.id} value={v.id}>
              {v.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <div className="ml-auto flex items-center gap-1">
        {current && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-xs" aria-label="More for this video">
                <Icon name="ellipsis" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={onRename}>Rename</DropdownMenuItem>
              <DropdownMenuItem onSelect={onReveal}>Show in {FILE_MANAGER}</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onSelect={onDelete}>
                Delete video
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </div>
  )
}
