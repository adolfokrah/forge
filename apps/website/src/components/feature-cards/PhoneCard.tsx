import { ImageCard } from './ImageCard'

/** The feature visual for mobile apps: the QR code page, and the app on a phone. */
export const PhoneCard = (): React.JSX.Element => (
  <ImageCard
    fade="right"
    name="phone"
    label="Forge's tab with a QR code that opens the app on a phone, beside a phone showing the app"
  />
)
