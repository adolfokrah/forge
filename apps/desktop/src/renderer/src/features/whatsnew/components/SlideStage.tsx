import themes from '@renderer/assets/whats-new/themes.mp4'
import panels from '@renderer/assets/whats-new/panels.mp4'
import projects from '@renderer/assets/whats-new/projects.mp4'
import browser from '@renderer/assets/whats-new/browser.mp4'
import themesStill from '@renderer/assets/whats-new/themes.webp'
import panelsStill from '@renderer/assets/whats-new/panels.webp'
import projectsStill from '@renderer/assets/whats-new/projects.webp'
import browserStill from '@renderer/assets/whats-new/browser.webp'
import { CAPTIONS } from '../lib/captions'
import type { SlideId } from '../lib/releases'
import { useCaption } from '../hooks/useCaption'

/** Each slide's clip: the real app, recorded doing the change (the still shows until it plays). */
const CLIPS: Record<SlideId, { video: string; still: string }> = {
  themes: { video: themes, still: themesStill },
  panels: { video: panels, still: panelsStill },
  projects: { video: projects, still: projectsStill },
  browser: { video: browser, still: browserStill }
}

/** Room the dialog's title, steps, footer and padding take, so the whole dialog fits the window. */
const CHROME = 270

/** The slide's clip in a 16:9 box, the clips' own shape, so nothing is cut off that never makes the dialog taller than the window. */
export function SlideStage({ id }: { id: SlideId }): React.JSX.Element {
  const clip = CLIPS[id]
  const { videoRef, caption, follow } = useCaption(CAPTIONS[id])
  return (
    <div
      className="mx-auto w-full"
      style={{ maxWidth: `max(280px, calc((100vh - ${CHROME}px) * 1.778))` }}
    >
      <span
        aria-hidden
        data-testid="whatsnew-stage"
        className="relative block aspect-video w-full overflow-hidden rounded-[12px] border border-line bg-ink"
      >
        <video
          key={id}
          ref={videoRef}
          onTimeUpdate={follow}
          src={clip.video}
          poster={clip.still}
          autoPlay
          muted
          loop
          playsInline
          disablePictureInPicture
          className="absolute inset-0 size-full animate-in object-contain duration-300 fade-in-0"
        />
        <span className="pointer-events-none absolute inset-x-3 bottom-3 flex justify-center">
          <span
            key={caption}
            className="max-w-[90%] animate-in rounded-[8px] bg-black/75 px-3 py-1.5 text-center text-[13.5px] leading-[1.35] text-white duration-200 fade-in-0"
          >
            {caption}
          </span>
        </span>
      </span>
    </div>
  )
}
