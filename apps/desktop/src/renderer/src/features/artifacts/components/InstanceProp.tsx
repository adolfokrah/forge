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
    <label className="art-field">
      <span>{name.replace(/[-_]/g, ' ')}</span>
      <input
        className="input"
        value={text}
        placeholder={fallback}
        onChange={(e) => setText(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
          if (e.key === 'Escape') setText(value ?? '')
        }}
      />
    </label>
  )
}
