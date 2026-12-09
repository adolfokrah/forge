import { useEffect, useRef, useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { queryClient, unwrap } from '@renderer/lib/query'
import type { FrameRect } from '@shared/ipc-types'
import { Icon } from '@renderer/components/ui/Icon'
import { Button, IconButton } from '@renderer/components/ui/Button'
import { useAppSettings } from '@renderer/queries/settings'
import { useProjects } from '@renderer/stores/projects'
import { useChat } from '@renderer/stores/chat'
import { addElement, addImage } from '@renderer/features/attachments/useAttachments'
import { cn } from '@renderer/lib/cn'
import { useUi } from '@renderer/stores/ui'
import { AnnotateOverlay } from './AnnotateOverlay'
import { PagePicker } from './PagePicker'
import { RunApprovalCard } from './RunApprovalCard'

function rectOf(el: HTMLElement): FrameRect {
  const r = el.getBoundingClientRect()
  return { x: r.left, y: r.top, width: r.width, height: r.height }
}

export function PreviewPane({
  projectId,
  hidden = false
}: {
  projectId: string
  hidden?: boolean
}): React.JSX.Element {
  const status = useProjects((s) => s.preview[projectId])
  // "Start the preview automatically" off (Settings): it waits for the Start button.
  const { autoStartPreview } = useAppSettings()
  const start = useMutation({
    mutationFn: () => unwrap(window.forge.preview.start(projectId))
  })
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop')
  const [reloadKey, setReloadKey] = useState(0)
  // Select: each click adds a part of the page; Done, Enter or the Select icon attaches them.
  const [picking, setPicking] = useState(false)
  const [drawing, setDrawing] = useState(false)
  const [note, setNote] = useState<string | null>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const url = status?.state === 'running' ? status.url : null
  // While the AI is working, a failed preview is usually about to be fixed.
  const aiWorking = useChat((s) => {
    const last = (s.messages[s.currentChat[projectId]] ?? []).at(-1)
    return last?.role === 'assistant' && last.status === 'working'
  })

  // The AI drives the preview (forge-browser): it asks to be shown, picks phone or
  // desktop, and says when it is acting so the person can follow or stop it.
  const [aiBusy, setAiBusy] = useState(false)
  const aiUsedAt = useRef(0)
  useEffect(
    () =>
      window.forge.preview.onControl((c) => {
        if (c.projectId !== projectId) return
        if (c.action === 'show') useUi.getState().showTab('preview')
        else if (c.action === 'device') setDevice(c.device)
        else if (c.busy) {
          aiUsedAt.current = Date.now()
          setAiBusy(true)
        } else
          // Stays up briefly between actions, so the badge doesn't flicker.
          setTimeout(() => Date.now() - aiUsedAt.current > 2500 && setAiBusy(false), 3000)
      }),
    [projectId]
  )

  const flash = (text: string): void => {
    setNote(text)
    setTimeout(() => setNote(null), 2500)
  }

  /**
   * Select: click one or more parts of the site; they're attached to the next
   * message. Clicking the Select icon again attaches what's selected (or cancels).
   */
  const pick = async (): Promise<void> => {
    if (picking) {
      void (pickedCount
        ? window.forge.preview.finishPick(projectId)
        : window.forge.preview.cancelPick(projectId))
      return
    }
    if (!frame.current) return
    queryClient.setQueryData(['preview', projectId, 'pick-count'], 0)
    setPicking(true)
    const res = await window.forge.preview.pick(projectId, rectOf(frame.current), true)
    setPicking(false)
    if (!res.success) return flash(res.error.message)
    for (const el of res.data) await addElement(projectId, el)
    if (res.data.length)
      flash(
        res.data.length === 1
          ? 'Added to your message. Now say what to change.'
          : `Added ${res.data.length} parts to your message. Now say what to change.`
      )
  }

  // How many are selected so far, for the Done button: asked four times a second while picking.
  const pickedCount =
    useQuery({
      queryKey: ['preview', projectId, 'pick-count'],
      queryFn: () => unwrap(window.forge.preview.pickCount(projectId)),
      enabled: picking,
      refetchInterval: 250,
      refetchOnWindowFocus: false
    }).data ?? 0

  /** Draw: mark up the live page; the screenshot includes the drawing. */
  const attachDrawing = async (): Promise<void> => {
    const stage = frame.current?.parentElement
    if (!stage) return
    const res = await window.forge.preview.capture(projectId, rectOf(stage))
    setDrawing(false)
    if (!res.success) return flash(res.error.message)
    await addImage(
      projectId,
      'Marked-up preview.png',
      new Blob([res.data as BlobPart], { type: 'image/png' })
    )
    flash('Added to your message. Now say what to change.')
  }

  // Escape cancels Select even when focus is in Forge, not in the site.
  useEffect(() => {
    if (!picking) return
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') void window.forge.preview.cancelPick(projectId)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [picking, projectId])

  return (
    <div className="tab-view active" hidden={hidden}>
      <div className="preview-toolbar">
        <IconButton title="Reload" disabled={!url} onClick={() => setReloadKey((k) => k + 1)}>
          <Icon name="refresh" />
        </IconButton>
        <div className="url-bar">
          <Icon name={picking ? 'inspect' : 'eye'} />
          <span className="url-text">
            {picking
              ? 'Click the parts you want to change · click one again to unselect it'
              : drawing
                ? 'Draw on the page, then attach it to your message · Esc to cancel'
                : (note ?? 'Preview · only you can see this')}
          </span>
          <PagePicker projectId={projectId} active={!!url && !hidden} />
        </div>
        <IconButton
          title="Select parts of the page to change (click as many as you like)"
          className={cn(picking && 'on')}
          disabled={!url}
          onClick={() => void pick()}
        >
          <Icon name="inspect" />
        </IconButton>
        <IconButton
          title="Draw on the page to show what to change"
          className={cn(drawing && 'on')}
          disabled={!url || !!picking}
          onClick={() => setDrawing((d) => !d)}
        >
          <Icon name="edit" />
        </IconButton>
        <div className="seg">
          <button
            type="button"
            className={device === 'desktop' ? 'on' : ''}
            title="Desktop"
            onClick={() => setDevice('desktop')}
          >
            <Icon name="device-desktop" />
          </button>
          <button
            type="button"
            className={device === 'mobile' ? 'on' : ''}
            title="Phone"
            onClick={() => setDevice('mobile')}
          >
            <Icon name="device-mobile" />
          </button>
        </div>
        <IconButton
          title="Open preview in your browser"
          disabled={!url}
          onClick={() => void window.forge.preview.openInBrowser(projectId)}
        >
          <Icon name="link-external" />
        </IconButton>
      </div>

      {status?.state === 'running' && status.attached && (
        <div className="preview-attached" role="status">
          <Icon name="plug" size={14} />
          <span>Using the server already running on port {status.attached.port}</span>
          <button
            type="button"
            className="link"
            title="Close that server and let Forge run the preview, so Forge and the AI can see its errors"
            onClick={() => void window.forge.preview.takeOver(projectId)}
          >
            Let Forge run it
          </button>
        </div>
      )}
      {url ? (
        <div className={cn('preview-stage', device === 'mobile' && 'mobile', picking && 'picking')}>
          <iframe
            ref={frame}
            key={reloadKey}
            className="site-frame"
            src={url}
            title="Site preview"
          />
          {picking && (
            <div
              className="annotate-toolbar pick-toolbar"
              role="toolbar"
              aria-label="Select parts of the page"
            >
              <span className="pick-count">
                {pickedCount
                  ? `${pickedCount} selected · click one again to unselect it`
                  : 'Click the parts you want to change'}
              </span>
              <span className="annotate-sep" />
              <Button
                variant="secondary"
                disabled={!pickedCount}
                onClick={() => void window.forge.preview.clearPick(projectId)}
              >
                Clear
              </Button>
              <Button
                variant="secondary"
                onClick={() => void window.forge.preview.cancelPick(projectId)}
              >
                Cancel
              </Button>
              <Button
                disabled={!pickedCount}
                onClick={() => void window.forge.preview.finishPick(projectId)}
              >
                <Icon name="add" size={14} /> Attach to message
              </Button>
            </div>
          )}
          {drawing && (
            <AnnotateOverlay onCancel={() => setDrawing(false)} onAttach={attachDrawing} />
          )}
          {/* Only while the AI's reply is still going. */}
          {aiBusy && aiWorking && (
            <div className="ai-driving" role="status">
              <span className="dot" />
              Forge is using the preview
              <button type="button" onClick={() => void window.forge.agents.cancel(projectId)}>
                Stop
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="preview-empty">
          <div>
            {status?.state === 'failed' && status.approve && !aiWorking ? (
              <RunApprovalCard
                key={status.message}
                projectId={projectId}
                message={status.message}
              />
            ) : status?.state === 'failed' && aiWorking ? (
              <>
                <Icon name="loading" spin size={24} />
                Forge is getting this project ready…
              </>
            ) : status?.state === 'failed' ? (
              <>
                <Icon name="warning" className="warn" size={24} />
                {status.message}
              </>
            ) : (status === undefined || status.state === 'stopped') &&
              !autoStartPreview &&
              !aiWorking ? (
              <>
                <Icon name="browser" size={24} />
                The preview starts when you’re ready.
                <Button
                  disabled={start.isPending}
                  onClick={() => start.mutate()}
                  title="Start this project's preview (Settings > Projects)"
                >
                  <Icon name="play" size={14} /> Start preview
                </Button>
              </>
            ) : (
              <>
                <Icon name="loading" spin size={24} />
                Getting the preview ready…
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
