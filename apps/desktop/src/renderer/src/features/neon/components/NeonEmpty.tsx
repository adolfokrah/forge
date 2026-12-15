import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle
} from '@renderer/components/ui/empty'
import { ErrorNote } from '@renderer/features/database/components/ErrorNote'

/** A Neon view before it has anything to show: a drawing, why, and what moves it on. */
export function NeonEmpty({
  art,
  title,
  text,
  error,
  children
}: {
  art: React.ReactNode
  title: string
  text: string
  error?: string | null
  children?: React.ReactNode
}): React.JSX.Element {
  return (
    <Empty className="p-6">
      <EmptyHeader className="max-w-[440px]">
        <EmptyMedia>{art}</EmptyMedia>
        <EmptyTitle className="text-[16px] font-medium text-paper">{title}</EmptyTitle>
        <EmptyDescription className="text-[14px] leading-[1.6] text-text-muted">
          {text}
        </EmptyDescription>
      </EmptyHeader>
      {(error || children) && (
        <EmptyContent className="max-w-[440px]">
          {error && <ErrorNote message={error} />}
          {children}
        </EmptyContent>
      )}
    </Empty>
  )
}
