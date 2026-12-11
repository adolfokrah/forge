import { useState } from 'react'
import type { ConnectorInfo } from '@shared/models'
import {
  openConnectorLink,
  useConnectorAccount,
  useConnectorOAuth,
  useConnectorSecrets,
  useMakeSiteKey
} from '@renderer/queries/connectors'

/** A connector's setup: its account key, its sign-in and its site keys, with what's typed. */
export function useConnectorSetup({
  projectId,
  c,
  onChange
}: {
  projectId: string
  c: ConnectorInfo
  onChange: (list?: ConnectorInfo[]) => void
}): {
  token: string
  setToken: (token: string) => void
  values: Record<string, string>
  setValues: React.Dispatch<React.SetStateAction<Record<string, string>>>
  replacing: Record<string, boolean>
  setReplacing: React.Dispatch<React.SetStateAction<Record<string, boolean>>>
  pasteInstead: boolean
  setPasteInstead: (pasteInstead: boolean) => void
  busy: boolean
  error: string | null
  saveAccount: (value: string | null) => Promise<void>
  signIn: (connect: boolean) => Promise<void>
  saveSecret: (name: string) => Promise<void>
  openLink: typeof openConnectorLink
} {
  const [token, setToken] = useState('')
  const [values, setValues] = useState<Record<string, string>>({})
  const [replacing, setReplacing] = useState<Record<string, boolean>>({})
  const [pasteInstead, setPasteInstead] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const account = useConnectorAccount(projectId)
  const oauth = useConnectorOAuth(projectId)
  const secrets = useConnectorSecrets(projectId)
  const siteKey = useMakeSiteKey(projectId)

  const saveAccount = async (value: string | null): Promise<void> => {
    setBusy(true)
    setError(null)
    try {
      await account.mutateAsync({ id: c.id, token: value })
      // One key for both: it's also the site's key, unless the site already has its own.
      const site = c.account?.siteSecret
      if (value && site && c.secretsUnset.includes(site))
        onChange(await secrets.mutateAsync({ id: c.id, values: { [site]: value } }))
      else onChange()
      setToken('')
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  const signIn = async (connect: boolean): Promise<void> => {
    setBusy(true)
    setError(null)
    try {
      await oauth.mutateAsync({ id: c.id, connect })
      if (!connect && c.account) await account.mutateAsync({ id: c.id, token: null })
      // Signed in: the service makes the site its own key (Resend: sending-only).
      if (connect && c.siteKeySecret && c.secretsUnset.includes(c.siteKeySecret)) {
        try {
          onChange(await siteKey.mutateAsync(c.id))
        } catch (e) {
          setError(
            `Connected, but ${c.name} couldn’t make a key for your site (${(e as Error).message}). Paste one below.`
          )
          onChange()
        }
        return
      }
      onChange()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  const saveSecret = async (name: string): Promise<void> => {
    setBusy(true)
    setError(null)
    try {
      const next = await secrets.mutateAsync({ id: c.id, values: { [name]: values[name] ?? '' } })
      setValues((v) => ({ ...v, [name]: '' }))
      setReplacing((r) => ({ ...r, [name]: false }))
      onChange(next)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return {
    token,
    setToken,
    values,
    setValues,
    replacing,
    setReplacing,
    pasteInstead,
    setPasteInstead,
    busy,
    error,
    saveAccount,
    signIn,
    saveSecret,
    openLink: openConnectorLink
  }
}
