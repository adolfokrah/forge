import { AppWindow, FileText, House, ShoppingCart, type LucideIcon } from 'lucide-react'
import type { StarterCard } from './starters'

/** Each starter card's icon. */
export const STARTER_ICON: Record<StarterCard['icon'], LucideIcon> = {
  house: House,
  app: AppWindow,
  document: FileText,
  cart: ShoppingCart
}
