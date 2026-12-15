import { Icon } from '@renderer/components/ui/Icon'
import { IconButton } from '@renderer/components/ui/WorkbenchButton'
import { useCopyText } from '../hooks/useCopyText'

/** A small copy button that shows a check for a moment once copied. */
export function Copy({ text }: { text: string }): React.JSX.Element {
  const { done, copy } = useCopyText()
  return (
    <IconButton title={done ? 'Copied' : 'Copy'} onClick={() => copy(text)}>
      <Icon name={done ? 'check' : 'copy'} size={14} />
    </IconButton>
  )
}
