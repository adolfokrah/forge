import { SHOWCASE_ART } from '../art/showcase'
import { dataUri } from '../art/svg'

/** A sample site's picture (a drawing, by name in art/showcase), as an image address. */
export const IMG = (name: string): string => dataUri(SHOWCASE_ART[name] ?? '')
