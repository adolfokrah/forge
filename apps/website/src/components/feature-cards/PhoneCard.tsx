import { ImageCard } from './ImageCard'

/** The feature visual for mobile apps: the QR code page, and the app on a phone. */
export const PhoneCard = (): React.JSX.Element => (
  <ImageCard
    fade="left"
    zoom={1.22}
    origin="right 45%"
    name="phone"
    label="A QR code that opens the app on a phone, beside a phone showing the app"
  />
)
