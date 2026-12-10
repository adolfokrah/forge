import { useEffect, useRef, useState } from 'react'
import { ATTACHMENT_TYPES } from '@shared/constants'
import { describeElement, figmaLabel, openFigma, type Draft } from './useAttachments'
import { FigmaPicker } from './FigmaPicker'
import { Icon } from '@renderer/components/ui/Icon'
import { IconButton } from '@renderer/components/ui/Button'

/** Chips above the text box. */
export function AttachmentTray({
  drafts,
  error,
  onRemove
}: {
  drafts: Draft[]
  error: string | null
  onRemove?: (id: string) => void
}): React.JSX.Element | null {
  if (!drafts.length && !error) return null
  const figmaLink = drafts.some((d) => d.kind === 'link' && d.figma)
  return (
    <div className="attach-tray">
      {drafts.length > 0 && (
        <div className="ctx-chips">
          {drafts.map((d) => {
            const label =
              d.kind === 'file'
                ? d.name
                : d.kind === 'link'
                  ? d.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
                  : d.kind === 'figma'
                    ? figmaLabel(d)
                    : describeElement(d)
            return (
              <span
                key={d.id}
                className="ctx-chip attach-chip"
                title={d.kind === 'link' ? d.url : label}
              >
                {d.kind === 'link' ? (
                  <Icon name={d.figma ? 'symbol-color' : 'globe'} size={12} />
                ) : d.preview ? (
                  <img src={d.preview} alt="" />
                ) : (
                  <Icon
                    name={
                      d.kind === 'element'
                        ? 'inspect'
                        : d.kind === 'figma'
                          ? 'symbol-color'
                          : 'file-pdf'
                    }
                    size={12}
                  />
                )}
                {d.kind === 'element' && <Icon name={d.frame ? 'layout' : 'inspect'} size={12} />}
                <span className="attach-name">{label}</span>
                {onRemove && (
                  <button type="button" title="Remove" onClick={() => onRemove(d.id)}>
                    <Icon name="close" size={12} />
                  </button>
                )}
              </span>
            )
          })}
        </div>
      )}
      {figmaLink && (
        <div className="attach-hint">
          <Icon name="info" size={12} /> Forge can&apos;t open Figma links. In Figma choose File,
          Save local copy, then drop the .fig file here.
        </div>
      )}
      {error && (
        <div className="attach-hint bad">
          <Icon name="warning" size={12} /> {error}
        </div>
      )}
    </div>
  )
}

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
  const [open, setOpen] = useState<null | 'menu' | 'link' | 'figma'>(null)
  const [link, setLink] = useState('')
  const fileInput = useRef<HTMLInputElement>(null)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent | KeyboardEvent): void => {
      if (
        e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)
      )
        setOpen(null)
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  const pickFiles = (): void => {
    setOpen(null)
    fileInput.current?.click()
  }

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
        <div className="menu up left">
          <button type="button" className="menu-row" onClick={pickFiles}>
            <Icon name="file-media" size={14} />
            <span className="menu-text">
              Image or PDF
              <small>Screenshots, sketches, mockups. You can also paste or drop them.</small>
            </span>
          </button>
          <button type="button" className="menu-row" onClick={() => setOpen('link')}>
            <Icon name="globe" size={14} />
            <span className="menu-text">
              Website link<small>Forge takes a screenshot to use as a reference.</small>
            </span>
          </button>
          <button type="button" className="menu-row" onClick={() => setOpen('figma')}>
            <Icon name="symbol-color" size={14} />
            <span className="menu-text">
              Figma design<small>Build screens from a Figma file.</small>
            </span>
          </button>
        </div>
      )}
      {open === 'link' && (
        <form
          className="menu up left menu-form"
          onSubmit={(e) => {
            e.preventDefault()
            if (onLink(link)) {
              setLink('')
              setOpen(null)
            }
          }}
        >
          <label className="menu-label" htmlFor="attach-link">
            Website link
          </label>
          <input
            id="attach-link"
            className="input"
            autoFocus
            placeholder="example.com"
            value={link}
            onChange={(e) => setLink(e.target.value)}
          />
          <button type="submit" className="btn" disabled={!link.trim()}>
            Add link
          </button>
        </form>
      )}
      {open === 'figma' && (
        <div className="menu up left menu-form">
          <div className="menu-label">Figma design</div>
          <ol className="figma-steps">
            <li>In Figma, open the file and choose File, Save local copy.</li>
            <li>Choose that .fig file here (or drop it on the message box).</li>
            <li>Pick the screens to build.</li>
          </ol>
          <button
            type="button"
            className="btn"
            onClick={async () => {
              setOpen(null)
              const res = await window.forge.figma.choose()
              if (res.success && res.data) openFigma(scope, res.data)
            }}
          >
            Choose .fig file…
          </button>
          <a className="link" style={{ fontSize: 12 }} onClick={pickFiles}>
            Or attach an exported picture instead
          </a>
        </div>
      )}
      <FigmaPicker scope={scope} />
    </div>
  )
}
