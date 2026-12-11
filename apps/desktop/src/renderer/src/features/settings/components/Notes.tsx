import { Button } from '@renderer/components/ui/Button'
import { useNotes } from '../hooks/useNotes'
import { Saved } from './Saved'

/** Notes for the AI: what it should always keep in mind for this project. */
export function Notes({
  projectId,
  initial
}: {
  projectId: string
  initial: string
}): React.JSX.Element {
  const { notes, setNotes, saved, savedAt, save } = useNotes(projectId, initial)
  return (
    <div className="set-section">
      <h3>Notes for the AI</h3>
      <p className="desc">
        Things the AI should always keep in mind for this project: who it is for, brand colors,
        words to avoid. Both Claude and GPT models read them.
      </p>
      <textarea
        className="input notes-box"
        rows={8}
        value={notes}
        placeholder={
          'This is the website for Brewline, a coffee subscription.\nBrand colors: espresso brown #2A1B12 and amber #E0A04A.\nThe audience is busy professionals.'
        }
        onChange={(e) => setNotes(e.target.value)}
      />
      <div className="set-actions">
        <Button disabled={notes === saved} onClick={save}>
          Save notes
        </Button>
        {notes === saved && <Saved at={savedAt} />}
      </div>
    </div>
  )
}
