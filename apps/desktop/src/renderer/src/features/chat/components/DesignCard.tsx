import { useDesignCard } from '../hooks/useDesignCard'
import { DesignCardView } from './DesignCardView'

/** The card's picture width; the frame is drawn scaled down to it. */
const WIDTH = 520
const HEIGHT = 200

/** A Design frame the AI sketched while the board wasn't showing: the frame, small; opens Design. */
export function DesignCard({
  projectId,
  id
}: {
  projectId: string
  id: string
}): React.JSX.Element {
  const { frame, base, open } = useDesignCard(projectId, id)
  const k = frame ? WIDTH / frame.w : 1
  return (
    <DesignCardView
      name={frame?.name ?? id}
      onOpen={open}
      picture={
        frame && base ? (
          <iframe
            title={frame.name}
            src={`${base}/${frame.id}.html?v=${frame.version}`}
            sandbox="allow-scripts"
            scrolling="no"
            tabIndex={-1}
            loading="lazy"
            className="pointer-events-none absolute top-0 left-0 origin-top-left border-0 bg-white"
            style={{ width: frame.w, height: HEIGHT / k, transform: `scale(${k})` }}
          />
        ) : null
      }
    />
  )
}
