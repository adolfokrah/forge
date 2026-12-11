import { useRef } from 'react'

/** The storage bar's hidden file picker, opened by Upload. */
export function useStorageBar(): { picker: React.RefObject<HTMLInputElement | null> } {
  const picker = useRef<HTMLInputElement>(null)
  return { picker }
}
