import { ImageCard } from './ImageCard'

/** The feature visual for publishing a site. */
export const PublishCard = (): React.JSX.Element => (
  <ImageCard
    name="publish"
    fade="left"
    zoom={1.25}
    origin="right 30%"
    label="Forge's Publish menu: the Strada shop is live at strada.forge-app.site, with changes ready to publish"
  />
)
