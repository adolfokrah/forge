import { useState } from 'react'

/** Whether a folded long message is opened. */
export function useUserText(): {
  open: boolean
  setOpen: React.Dispatch<React.SetStateAction<boolean>>
} {
  const [open, setOpen] = useState(false)
  return { open, setOpen }
}
