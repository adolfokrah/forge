import {
  AppWindow,
  FileText,
  House,
  ShoppingCart,
  type Icon as PhosphorIcon
} from '@phosphor-icons/react'
import type { StarterCard } from './starters'

/** Each starter card's icon. */
export const STARTER_ICON: Record<StarterCard['icon'], PhosphorIcon> = {
  house: House,
  app: AppWindow,
  document: FileText,
  cart: ShoppingCart
}
