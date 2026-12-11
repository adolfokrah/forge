import { useState } from 'react'
import { useGitHub } from '@renderer/stores/github'
import { openGitHubUrl } from '@renderer/queries/github'

/** The GitHub sign-in code: copying it, opening GitHub's page, and cancelling. */
export function useDeviceCodeSignIn(): {
  signIn: ReturnType<typeof useGitHub.getState>['signIn']
  cancelSignIn: () => void
  copied: boolean
  copyAndOpen: () => Promise<void>
} {
  const { signIn, cancelSignIn } = useGitHub()
  const [copied, setCopied] = useState(false)

  const copyAndOpen = async (): Promise<void> => {
    if (!signIn) return
    try {
      await navigator.clipboard.writeText(signIn.userCode)
      setCopied(true)
    } catch {
      setCopied(false)
    }
    await openGitHubUrl(signIn.verificationUri)
  }

  return { signIn, cancelSignIn, copied, copyAndOpen }
}
