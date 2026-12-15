import { Button } from '@renderer/components/ui/button'
import { Textarea } from '@renderer/components/ui/textarea'
import { useNotes } from '../../hooks/useNotes'
import { PageHeader } from '../layout/PageHeader'

/** Notes for the AI: what it should always remember about this project (AGENTS.md). */
export function NotesPage({
  projectId,
  initial
}: {
  projectId: string
  initial: string
}): React.JSX.Element {
  const { notes, setNotes, isSaved, save } = useNotes(projectId, initial)
  return (
    <>
      <PageHeader title="Notes for the AI">
        What the AI should always remember about this project. Forge keeps it in AGENTS.md.
      </PageHeader>
      <Textarea
        aria-label="Notes for the AI"
        className="min-h-[440px] rounded-[12px] border-line bg-ink px-[18px] py-4 font-mono text-[13px] leading-[1.7] text-text-muted shadow-none placeholder:text-text-faint md:text-[13px] dark:bg-ink"
        value={notes}
        placeholder={
          'This is the website for Brewline, a coffee subscription.\nBrand colors: espresso brown #2A1B12 and amber #E0A04A.\nThe audience is busy professionals.'
        }
        onChange={(e) => setNotes(e.target.value)}
      />
      <div className="mt-3 flex items-center gap-2">
        <span className="mr-auto text-[13px] text-text-faint">
          {isSaved ? 'Saved · the AI reads this at the start of every chat' : 'Not saved yet'}
        </span>
        <Button
          size="sm"
          className="px-[14px] text-[14px] font-medium"
          disabled={isSaved}
          onClick={() => void save()}
        >
          Save
        </Button>
      </div>
    </>
  )
}
