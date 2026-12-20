import type { SlideId } from '../lib/releases'
import { BrowserArt } from './art/BrowserArt'
import { PanelsArt } from './art/PanelsArt'
import { ProjectsArt } from './art/ProjectsArt'
import { ThemesArt } from './art/ThemesArt'

/** The picture for one slide. It fades in when the slide changes, then moves by itself. */
export function SlideArt({ id }: { id: SlideId }): React.JSX.Element {
  return (
    <div
      key={id}
      className="absolute inset-0 grid place-items-center animate-in fade-in-0 slide-in-from-bottom-2 duration-300"
    >
      {id === 'themes' && <ThemesArt />}
      {id === 'panels' && <PanelsArt />}
      {id === 'projects' && <ProjectsArt />}
      {id === 'browser' && <BrowserArt />}
    </div>
  )
}
