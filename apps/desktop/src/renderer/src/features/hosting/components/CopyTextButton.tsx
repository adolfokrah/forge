import { Button } from '@renderer/components/ui/button'
import { useCopyText } from '../hooks/useCopyText'

/** "Copy" in the records table (frames: .rr .cp); says Copied for a moment. */
export function CopyTextButton({ text }: { text: string }): React.JSX.Element {
  const { done, copy } = useCopyText()
  return (
    <Button
      variant="outline"
      size="xs"
      className="h-[21px] rounded-[6px] px-2 text-[12px] font-normal text-text-muted"
      onClick={() => copy(text)}
    >
      {done ? 'Copied' : 'Copy'}
    </Button>
  )
}
