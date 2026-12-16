import { networkInterfaces } from 'os'
import QRCode from 'qrcode'
import { previewStatus } from '../preview/dev-server'
import { PHONE_PROCESS, processStatus } from '../preview/processes'
import { expoUrl, lanAddress } from './lan-address'

/** How the person opens their mobile app: the Expo Go address and a QR code of it. */
export interface MobileConnect {
  url: string
  /** The QR code, as an SVG data URL. */
  qr: string
}

/** The running app's Expo Go address and QR code; throws a plain message when it can't be reached. */
export async function mobileConnect(projectId: string): Promise<MobileConnect> {
  // Its own server when it runs next to a website; else the project's one server.
  const status = processStatus(projectId, PHONE_PROCESS) ?? previewStatus(projectId)
  if (status.state !== 'running') throw new Error('Your app is still starting.')
  const port = Number(new URL(status.url).port)
  const address = lanAddress(networkInterfaces())
  if (!address)
    throw new Error(
      'This computer isn’t on a network. Connect to Wi-Fi to open the app on your phone.'
    )
  const url = expoUrl(address, port)
  const svg = await QRCode.toString(url, { type: 'svg', margin: 0, errorCorrectionLevel: 'M' })
  return { url, qr: `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}` }
}
