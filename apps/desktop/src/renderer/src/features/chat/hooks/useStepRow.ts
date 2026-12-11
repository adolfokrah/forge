import { useState } from 'react'

/** Whether a step's code peek is opened. */
export function useStepRow(): {
  open: boolean
  setOpen: React.Dispatch<React.SetStateAction<boolean>>
} {
  const [open, setOpen] = useState(false)
  return { open, setOpen }
}
