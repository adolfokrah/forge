import { ImageCard } from './ImageCard'

/** The feature visual for seeing who visits. */
export const VisitorsCard = (): React.JSX.Element => (
  <ImageCard
    name="visitors"
    fade="right"
    zoom={1.3}
    origin="left 15%"
    label="Forge's Analytics: live visitors, visitor counts and a world map of where they come from"
  />
)
