import { useState } from 'react'

/** The "where your project files are kept" menu: open or not, and picking closes it first. */
export function useSourcePicker(): {
  open: boolean
  setOpen: (open: boolean) => void
  choose: (pick: () => void) => () => void
} {
  const [open, setOpen] = useState(false)
  return {
    open,
    setOpen,
    choose: (pick) => () => {
      setOpen(false)
      pick()
    }
  }
}
