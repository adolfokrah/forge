import { Spinner } from '@renderer/components/ui/spinner'
import { ErrorNote } from '@renderer/features/database/components/ErrorNote'

/** A Neon view while its status loads, or the problem that stopped it. */
export function NeonLoading({ error }: { error: string | null }): React.JSX.Element {
  return (
    <div className="flex flex-1 items-center justify-center p-6 text-[13.5px] text-text-muted">
      {error ? (
        <ErrorNote message={error} />
      ) : (
        <span className="flex items-center gap-2">
          <Spinner /> Loading…
        </span>
      )}
    </div>
  )
}
