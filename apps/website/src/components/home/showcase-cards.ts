import { DescribeCard } from '../feature-cards/DescribeCard'
import { DesktopCard } from '../feature-cards/DesktopCard'
import { DesignCard } from '../feature-cards/DesignCard'
import { FigmaCard } from '../feature-cards/FigmaCard'
import { MotionCard } from '../feature-cards/MotionCard'
import { PhoneCard } from '../feature-cards/PhoneCard'
import { PublishCard } from '../feature-cards/PublishCard'
import { VisitorsCard } from '../feature-cards/VisitorsCard'

/** Each showcase step's picture, by the step's id in content/home. */
export const CARDS: Record<string, () => React.JSX.Element> = {
  describe: DescribeCard,
  design: DesignCard,
  phone: PhoneCard,
  desktop: DesktopCard,
  motion: MotionCard,
  figma: FigmaCard,
  publish: PublishCard,
  visitors: VisitorsCard
}
