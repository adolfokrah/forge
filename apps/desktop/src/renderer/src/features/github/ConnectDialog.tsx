import { useState } from 'react'
import { Icon } from '@renderer/components/ui/Icon'
import { Button, IconButton } from '@renderer/components/ui/Button'
import { useGitHub } from '@renderer/stores/github'

/**
 * GitHub sign-in: shows the one-time code, opens github.com/login/device, and
 * closes by itself when GitHub confirms (the store listens for it).
 */
export function ConnectDialog(): React.JSX.Element | null {
  const { signIn, cancelSignIn } = useGitHub()
  const [copied, setCopied] = useState(false)
  if (!signIn) return null

  const copyAndOpen = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(signIn.userCode)
      setCopied(true)
    } catch {
      setCopied(false)
    }
    await window.forge.github.openUrl(signIn.verificationUri)
  }

  return (
    <div className="modal-overlay open">
      <div className="modal" role="dialog" aria-labelledby="gh-connect-t">
        <div className="modal-head">
          <Icon name="github" size={20} />
          <h2 className="h2" id="gh-connect-t">
            Connect GitHub
          </h2>
          <IconButton title="Cancel" onClick={cancelSignIn}>
            <Icon name="close" />
          </IconButton>
        </div>
        <div className="modal-body">
          <p className="muted" style={{ margin: 0 }}>
            Enter this code on GitHub to let Forge save and open your projects there.
          </p>
          <div className="device-code" aria-label="Sign-in code">
            {signIn.userCode}
          </div>
          <ol className="figma-steps">
            <li>Click the button below. GitHub opens in your browser.</li>
            <li>Paste the code{copied ? ' (already copied)' : ''} and approve Forge Desktop.</li>
            <li>Come back here. This closes by itself.</li>
          </ol>
          <div className="thinking">
            <Icon name="loading" spin /> Waiting for GitHub…
          </div>
        </div>
        <div className="modal-foot">
          <span className="left">
            <Icon name="lock" size={14} />
            Forge never sees your GitHub password.
          </span>
          <Button variant="secondary" onClick={cancelSignIn}>
            Cancel
          </Button>
          <Button onClick={() => void copyAndOpen()}>
            <Icon name="link-external" size={14} /> Copy code and open GitHub
          </Button>
        </div>
      </div>
    </div>
  )
}
