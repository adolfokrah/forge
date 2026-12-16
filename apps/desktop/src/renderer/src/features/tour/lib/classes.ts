// Class lists the tour's pretend window shares, taken from the app's own components.
import { ROW } from '@renderer/features/sidebar/lib/classes'

/** A sidebar row, as shadcn's sidebar menu button with the app's ROW look on top. */
export const SIDE_ROW = `flex w-full items-center overflow-hidden text-left [&>span:last-child]:truncate [&>svg]:shrink-0 ${ROW}`
