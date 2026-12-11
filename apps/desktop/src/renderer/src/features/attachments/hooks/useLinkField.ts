import { useState } from 'react'

/** The website link box: its text, and adding it (cleared once it was added). */
export function useLinkField(
  onLink: (url: string) => boolean,
  onAdded: () => void
): { link: string; setLink: (text: string) => void; submit: (e: React.FormEvent) => void } {
  const [link, setLink] = useState('')
  const submit = (e: React.FormEvent): void => {
    e.preventDefault()
    if (onLink(link)) {
      setLink('')
      onAdded()
    }
  }
  return { link, setLink, submit }
}
