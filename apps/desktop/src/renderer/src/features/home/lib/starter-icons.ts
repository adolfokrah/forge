import {
  AppWindow,
  ChalkboardTeacher,
  DeviceMobileCamera,
  FileText,
  FilmSlate,
  Desktop,
  Globe,
  PenNib,
  House,
  RocketLaunch,
  ShoppingCart,
  Sparkle,
  type Icon as PhosphorIcon
} from '@phosphor-icons/react'
import type { CreateKindOption } from './create-kinds'
import type { StarterCard } from './starters'

/** Each starter card's icon. */
export const STARTER_ICON: Record<StarterCard['icon'], PhosphorIcon> = {
  house: House,
  app: AppWindow,
  document: FileText,
  cart: ShoppingCart,
  rocket: RocketLaunch,
  clip: DeviceMobileCamera,
  explainer: ChalkboardTeacher,
  sparkle: Sparkle
}

/** Each "what to create" choice's icon. */
export const CREATE_KIND_ICON: Record<CreateKindOption['icon'], PhosphorIcon> = {
  design: PenNib,
  globe: Globe,
  film: FilmSlate,
  phone: DeviceMobileCamera,
  desktop: Desktop
}
