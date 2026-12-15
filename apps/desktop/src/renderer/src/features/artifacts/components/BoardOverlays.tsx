import { selectionBar } from '../lib/board-state'
import type { ArtifactsBoard } from '../hooks/useArtifactsBoard'
import { BoardError } from './BoardError'
import { BoardHint } from './BoardHint'
import { NotePopover } from './NotePopover'
import { PickedChange } from './PickedChange'
import { SketchBars } from './SketchBars'
import { TextEditsBar } from './TextEditsBar'
import { UndoBar } from './UndoBar'

/** Notices and popovers over the board: hints, Undo, a picked change, drawing, text edits, a note, errors. */
export function BoardOverlays({ b }: { b: ArtifactsBoard }): React.JSX.Element {
  const { core, edit } = b
  const { hint, error, setError } = core.notices
  const { undo, restore } = core.undo
  const { shown, selected, many } = core.shownFrames
  const { view } = core.boardView
  const { setTool } = core.tools
  const { picked, setPicked, askChange } = edit.picked
  const { edits, sendEdits, discardEdits } = edit.textEdits
  const { note, setNote, addNote, deleteOpenNote } = edit.notes
  const raised = selectionBar(selected, many, core.drags.moving, core.drags.box) !== null
  return (
    <>
      {hint && <BoardHint text={hint} raised={raised} />}
      {undo && <UndoBar label={undo.label} raised={raised} onUndo={() => void restore()} />}
      {picked && (
        <PickedChange
          picked={picked}
          shown={shown}
          view={view}
          onCancel={() => setPicked(null)}
          onSend={(t) => void askChange(picked, t)}
        />
      )}
      <SketchBars
        tool={core.tools.tool}
        sketching={edit.sketching}
        shown={shown}
        onDiscard={() => {
          edit.sketching.setSketch(null)
          setTool('select')
        }}
        onDesign={() => void edit.sketchDesign.designFromSketch()}
      />
      {edits.length > 0 && (
        <TextEditsBar
          count={edits.length}
          onSend={() => void sendEdits()}
          onDiscard={discardEdits}
        />
      )}
      {note && (
        <NotePopover
          key={`${note.frame}-${note.note?.id ?? `${note.x},${note.y}`}`}
          left={note.left}
          top={note.top}
          note={note.note}
          onCancel={() => setNote(null)}
          onDelete={deleteOpenNote}
          onAdd={(kind, text) => void addNote(kind, text)}
        />
      )}
      {error && <BoardError text={error} onDismiss={() => setError(null)} />}
    </>
  )
}
