import { useEffect, useState } from 'react'
import { useUi } from '@renderer/stores/ui'
import { rememberedLinkChoice, rememberLinkChoice, type LinkWhere } from '../lib/link-choice'

/**
 * Web links clicked in Forge: opens them where the person chose (remembered for the
 * site, or asked in the dialog). Forge's browser is a preview tab, so the Preview shows; without an
 * open project preview the link goes to their own browser instead, with a note.
 */
export function useLinkChoice(): {
  url: string | null
  note: string | null
  /** "Remember for this site" is ticked. */
  remember: boolean
  setRemember: (on: boolean) => void
  open: (where: LinkWhere) => void
  cancel: () => void
} {
  const [url, setUrl] = useState<string | null>(null)
  const [note, setNote] = useState<string | null>(null)
  const [remember, setRemember] = useState(false)

  const go = async (link: string, where: LinkWhere): Promise<void> => {
    const res = await window.forge.app.openLinkIn(link, where)
    if (where === 'forge' && res.success && res.data) {
      useUi.getState().showTab('preview')
      return
    }
    if (where === 'forge') {
      setNote('Forge’s browser lives in a project’s Preview, so this opened in your browser.')
      setTimeout(() => setNote(null), 4000)
      await window.forge.app.openLinkIn(link, 'external')
    }
  }

  useEffect(
    () =>
      window.forge.app.onOpenLink(({ url: link }) => {
        const saved = rememberedLinkChoice(link)
        if (saved) return void go(link, saved)
        setRemember(false)
        setUrl(link)
      }),
    []
  )

  return {
    url,
    note,
    remember,
    setRemember,
    open: (where) => {
      if (!url) return
      if (remember) rememberLinkChoice(where, url)
      setUrl(null)
      void go(url, where)
    },
    cancel: () => setUrl(null)
  }
}
