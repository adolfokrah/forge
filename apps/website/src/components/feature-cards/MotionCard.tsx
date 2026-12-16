import { ImageCard } from './ImageCard'

/** The feature visual for videos made in Motion. */
export const MotionCard = (): React.JSX.Element => (
  <ImageCard
    fade="right"
    zoom={1.14}
    origin="left 60%"
    name="motion"
    label="A launch film playing in Forge, with the request and its video card from the chat"
  />
)
