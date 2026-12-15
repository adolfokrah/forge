import { FileText, Palette, Ruler, Users } from 'lucide-react'
import { Badge } from '@renderer/components/ui/badge'
import { Button } from '@renderer/components/ui/button'
import { cn } from '@renderer/lib/cn'
import { Textarea } from '@renderer/components/ui/textarea'
import { useNotes } from '../../hooks/useNotes'
import { InfoTiles } from '../layout/InfoTiles'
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
      <InfoTiles
        tiles={[
          {
            icon: Users,
            title: 'Who it’s for',
            text: 'The business and the people the site speaks to.'
          },
          { icon: Palette, title: 'The look', text: 'Brand colours, fonts and the feel you want.' },
          { icon: Ruler, title: 'House rules', text: 'Things the AI should always or never do.' }
        ]}
      />
      <div className="overflow-hidden rounded-[12px] border border-line bg-ink">
        <div className="flex items-center gap-2 border-b border-line bg-ink-2 px-[14px] py-[9px] text-[13px] text-text-muted">
          <FileText className="size-[14px]" strokeWidth={1.7} />
          <span className="font-mono text-[12.5px]">AGENTS.md</span>
          <Badge
            className={cn(
              'ml-auto h-[18px] rounded-full border-0 px-[7px] text-[11px] font-medium',
              isSaved ? 'bg-ink-3 text-text-muted' : 'bg-brand text-white'
            )}
          >
            {isSaved ? 'Saved' : 'Edited'}
          </Badge>
        </div>
        <Textarea
          aria-label="Notes for the AI"
          className="min-h-[340px] rounded-none border-0 bg-ink px-[18px] py-4 font-mono text-[13px] leading-[1.7] text-text-muted shadow-none placeholder:text-text-faint focus-visible:ring-0 md:text-[13px] dark:bg-ink"
          value={notes}
          placeholder={
            'This is the website for Brewline, a coffee subscription.\nBrand colors: espresso brown #2A1B12 and amber #E0A04A.\nThe audience is busy professionals.'
          }
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>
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
