import { ImageCard } from './ImageCard'

/** The feature visual for describing a site in the chat. */
export const DescribeCard = (): React.JSX.Element => (
  <ImageCard
    fade="top"
    zoom={1.3}
    origin="center bottom"
    lift="8%"
    name="describe"
    label="Forge's chat: a sale banner asked for with a photo, Forge's to-do list, the files it changed and a card that opens the page, above the message box"
  />
)
