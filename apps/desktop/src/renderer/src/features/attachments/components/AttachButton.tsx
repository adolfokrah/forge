import { ATTACHMENT_TYPES } from '@shared/constants'
import { Icon } from '@renderer/components/ui/Icon'
import { IconButton } from '@renderer/components/ui/Button'
import { useAttachMenu } from '../hooks/useAttachMenu'
import { useLinkField } from '../hooks/useLinkField'
import { FigmaPicker } from '../FigmaPicker'
import { AttachMenuList } from './AttachMenuList'
import { LinkForm } from './LinkForm'
import { FigmaSteps } from './FigmaSteps'

/** The "+" button: images and PDFs, a website link, or a Figma export. */
export function AttachButton({
  scope,
  onFiles,
  onLink
}: {
  scope: string
  onFiles: (files: FileList) => void
  onLink: (url: string) => boolean
}): React.JSX.Element {
  const { open, setOpen, ref, fileInput, pickFiles, chooseFigmaFile } = useAttachMenu(scope)
  // Kept here, so a half-typed link survives the menu closing.
  const { link, setLink, submit } = useLinkField(onLink, () => setOpen(null))

  return (
    <div className="model-picker" ref={ref}>
      <IconButton
        title="Attach images, a website or a Figma design"
        onClick={() => setOpen(open ? null : 'menu')}
      >
        <Icon name="add" />
      </IconButton>
      <input
        ref={fileInput}
        type="file"
        multiple
        hidden
        accept={ATTACHMENT_TYPES.join(',')}
        onChange={(e) => {
          if (e.target.files?.length) onFiles(e.target.files)
          e.target.value = ''
        }}
      />
      {open === 'menu' && (
        <AttachMenuList
          onFiles={pickFiles}
          onLink={() => setOpen('link')}
          onFigma={() => setOpen('figma')}
        />
      )}
      {open === 'link' && <LinkForm link={link} setLink={setLink} onSubmit={submit} />}
      {open === 'figma' && (
        <FigmaSteps onChoose={() => void chooseFigmaFile()} onPickFiles={pickFiles} />
      )}
      <FigmaPicker scope={scope} />
    </div>
  )
}
