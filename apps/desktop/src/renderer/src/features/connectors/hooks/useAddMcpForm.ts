import { useState } from 'react'
import type { CustomMcpInput } from '@shared/models'
import { useAddCustomMcp } from '@renderer/queries/customMcp'

export type AuthChoice = CustomMcpInput['auth']

/** The Add MCP server form's fields, its Advanced section, and adding it. */
export function useAddMcpForm(
  projectId: string,
  onAdded: () => void
): {
  name: string
  setName: (v: string) => void
  url: string
  setUrl: (v: string) => void
  auth: AuthChoice
  setAuth: (v: AuthChoice) => void
  header: string
  setHeader: (v: string) => void
  secret: string
  setSecret: (v: string) => void
  /** Advanced (how to sign in) is open. */
  advanced: boolean
  setAdvanced: (open: boolean) => void
  ready: boolean
  busy: boolean
  error: string | null
  connect: () => void
} {
  const [name, setName] = useState('')
  const [url, setUrl] = useState('')
  const [auth, setAuth] = useState<AuthChoice>('auto')
  const [header, setHeader] = useState('X-API-Key')
  const [secret, setSecret] = useState('')
  const [advanced, setAdvanced] = useState(false)
  const add = useAddCustomMcp(projectId)
  const needsKey = auth === 'bearer' || auth === 'api_key'
  const ready = !!url.trim() && (!needsKey || !!secret.trim()) && !add.isPending
  const connect = (): void => {
    if (!ready) return
    add.mutate(
      {
        name,
        url,
        auth,
        ...(auth === 'api_key' ? { header } : {}),
        ...(needsKey ? { secret } : {})
      },
      { onSuccess: onAdded }
    )
  }
  return {
    name,
    setName,
    url,
    setUrl,
    auth,
    setAuth,
    header,
    setHeader,
    secret,
    setSecret,
    advanced,
    setAdvanced,
    ready,
    busy: add.isPending,
    error: add.error?.message ?? null,
    connect
  }
}
