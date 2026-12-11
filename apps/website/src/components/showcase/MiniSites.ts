// Live example websites for the scrolling showcase. Each is laid out at desktop size
// (1280 x 800) and scaled down to its card, so it reads like a real site in motion.
// Photos are from Unsplash (credits in public/showcase/CREDITS.md). Styles: showcase.css.
import { Bakery } from './sites/Bakery'
import { Ceramics } from './sites/Ceramics'
import { Salon } from './sites/Salon'
import { Restaurant } from './sites/Restaurant'
import { Photographer } from './sites/Photographer'
import { Architect } from './sites/Architect'
import { RunClub } from './sites/RunClub'
import { Coffee } from './sites/Coffee'

/** The example sites in the top row, scrolling one way. */
export const miniSitesTop = [Bakery, Ceramics, Salon, Restaurant]
/** The example sites in the bottom row, scrolling the other way. */
export const miniSitesBottom = [Photographer, Architect, RunClub, Coffee]
