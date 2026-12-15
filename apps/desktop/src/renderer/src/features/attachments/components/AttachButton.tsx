import { Plus } from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import { DropdownMenu, DropdownMenuTrigger } from '@renderer/components/ui/dropdown-menu'
import { SELECT_ICON } from '@renderer/features/chat/lib/classes'
import { useAttachMenu } from '../hooks/useAttachMenu'
import { useLinkField } from '../hooks/useLinkField'
import { FigmaPicker } from '../FigmaPicker'
import { AttachMenuList } from './AttachMenuList'

/** The "+" button (frame split-attach): files, a website link, or a Figma design. */
export function AttachButton({
  scope,
  onFiles,
  onLink
}: {
  scope: string
  onFiles: (files: FileList) => void
  onLink: (url: string) => boolean
}): React.JSX.Element {
  const { open, setOpen, linkOpen, showLink, fileInput, pickFiles, chooseFigmaFile } =
    useAttachMenu(scope)
  // Kept here, so a half-typed link survives the menu closing.
  const { link, setLink, submit } = useLinkField(onLink, () => setOpen(false))

  return (
    <>
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className={SELECT_ICON} title="Attach">
            <Plus className="size-[15px]" />
          </Button>
        </DropdownMenuTrigger>
        <AttachMenuList
          onFiles={pickFiles}
          linkOpen={linkOpen}
          onLink={showLink}
          link={link}
          setLink={setLink}
          submitLink={submit}
          onChooseFigma={() => void chooseFigmaFile()}
        />
      </DropdownMenu>
      <input
        ref={fileInput}
        type="file"
        multiple
        hidden
        data-testid="attach-files"
        onChange={(e) => {
          if (e.target.files?.length) onFiles(e.target.files)
          e.target.value = ''
        }}
      />
      <FigmaPicker scope={scope} />
    </>
  )
}
