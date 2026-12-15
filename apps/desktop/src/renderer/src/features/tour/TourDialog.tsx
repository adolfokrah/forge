import { Button, IconButton } from '@renderer/components/ui/WorkbenchButton'
import { Icon } from '@renderer/components/ui/Icon'
import { useTour } from './hooks/useTour'
import { useDemoClock } from './hooks/useDemoClock'
import { SCRIPTS } from './lib/scenes'
import { TourDots } from './components/TourDots'
import { TourStage } from './components/TourStage'
import { TourClip } from './components/TourClip'
import { TourChapters } from './components/TourChapters'

/** The welcome tour: AI chat, Artifacts and Connectors, each told beside a 30-second clip. */
export function TourDialog(): React.JSX.Element | null {
  const { open, steps, step, index, isLast, next, back, goTo, finish } = useTour()
  const { t, seek } = useDemoClock(open ? step.id : '')
  if (!open) return null
  const script = SCRIPTS[step.id]

  return (
    <div className="modal-overlay open tour-overlay">
      <div className="modal tour" role="dialog" aria-modal aria-labelledby="tour-title">
        <div className="tour-side">
          <div className="tour-side-head">
            <span className="tour-kicker">
              <Icon name={step.icon} size={14} /> {step.label}
              <span className="muted">
                {' '}
                · {index + 1} of {steps.length}
              </span>
            </span>
            <IconButton title="Close (Esc)" onClick={finish}>
              <Icon name="close" />
            </IconButton>
          </div>
          <h2 className="tour-title" id="tour-title">
            {step.title}
          </h2>
          <p className="tour-body">{step.body}</p>
          <TourChapters script={script} t={t} onSeek={seek} />
          <div className="tour-foot">
            <TourDots steps={steps} index={index} onPick={goTo} />
            {!isLast && (
              <Button variant="ghost" onClick={finish}>
                Skip
              </Button>
            )}
            {index > 0 && (
              <Button variant="secondary" onClick={back}>
                Back
              </Button>
            )}
            <Button onClick={next}>
              {isLast ? 'Start building' : 'Next'} <Icon name="arrow-right" size={14} />
            </Button>
          </div>
        </div>
        <div className="tour-screen">
          <TourStage script={script} t={t}>
            <TourClip id={step.id} t={t} />
          </TourStage>
        </div>
      </div>
    </div>
  )
}
