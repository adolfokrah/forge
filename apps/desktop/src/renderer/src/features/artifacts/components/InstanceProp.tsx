import { Input } from '@renderer/components/ui/input'
import { FIELD } from '../lib/classes'
import { useInstanceProp } from '../hooks/useInstanceProp'

/** One property of a component instance: typed in place, saved when it's left. */
export function InstanceProp({
  name,
  value,
  fallback,
  onSet
}: {
  name: string
  value: string | undefined
  fallback: string
  onSet: (value: string | null) => void
}): React.JSX.Element {
  const { text, setText, commit } = useInstanceProp(value, onSet)
  return (
    <label className="flex flex-col gap-1 text-[12.5px] text-text-faint capitalize">
      {name.replace(/[-_]/g, ' ')}
      <Input
        className={FIELD}
        value={text}
        placeholder={fallback}
        onChange={(e) => setText(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          e.stopPropagation()
          if (e.key === 'Enter') e.currentTarget.blur()
          if (e.key === 'Escape') setText(value ?? '')
        }}
      />
    </label>
  )
}
