import { PhonePreview } from './components/PhonePreview'
import { usePhonePreview } from './hooks/usePhonePreview'

/** The Preview tab of a phone app, once its dev server runs. */
export function MobilePreview({ projectId }: { projectId: string }): React.JSX.Element {
  const { qr, url, error } = usePhonePreview(projectId, true)
  return <PhonePreview qr={qr} url={url} error={error} />
}
