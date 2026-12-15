import { useMobileConnect } from '@renderer/queries/mobile'

/** The phone app's QR code and address while its dev server runs. */
export function usePhonePreview(
  projectId: string,
  running: boolean
): { qr: string | null; url: string | null; error: string | null } {
  const { data, error } = useMobileConnect(projectId, running)
  return { qr: data?.qr ?? null, url: data?.url ?? null, error }
}
