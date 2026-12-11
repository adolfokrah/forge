import { DescribeCard } from '../feature-cards/DescribeCard'
import { FigmaCard } from '../feature-cards/FigmaCard'
import { PublishCard } from '../feature-cards/PublishCard'
import { VisitorsCard } from '../feature-cards/VisitorsCard'

/** Each showcase step's picture, by the step's id in content/home. */
export const CARDS: Record<string, () => React.JSX.Element> = {
  describe: DescribeCard,
  figma: FigmaCard,
  publish: PublishCard,
  visitors: VisitorsCard
}
