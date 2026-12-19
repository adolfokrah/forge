import { join } from 'node:path'
import { RUNTIME_DIR } from '../agents/shell-env'
import type { VoiceModelId } from '@shared/models'

/** Speech models live here, one file each, shared by every project. */
export const VOICE_DIR = join(RUNTIME_DIR, 'voice')

export interface VoiceModel {
  id: VoiceModelId
  /** Hugging Face repository and the commit the file is pinned to. */
  repo: string
  revision: string
  file: string
  bytes: number
  /** Hex sha256 of the file, checked after every download. */
  sha256: string
}

// The same GGUF builds T3 Code and Orca ship (handy-computer on Hugging Face), pinned by
// commit and checksum so an upstream change can never swap the file under us.
export const VOICE_MODELS: readonly VoiceModel[] = [
  {
    id: 'parakeet-v3',
    repo: 'handy-computer/parakeet-tdt-0.6b-v3-gguf',
    revision: '85ac09ea12fc4b1112fa76810059364bc6adc9de',
    file: 'parakeet-tdt-0.6b-v3-Q8_0.gguf',
    bytes: 739508576,
    sha256: '5859f77944efcd8eafa23a6350731960b2b55b2203df51f319665c807d802cc7'
  },
  {
    id: 'parakeet-en',
    repo: 'handy-computer/parakeet-unified-en-0.6b-gguf',
    revision: '7e948f21b7bdbac698d3318db9d350f1096f3b6c',
    file: 'parakeet-unified-en-0.6b-Q8_0.gguf',
    bytes: 731357568,
    sha256: '4b50b6dd862bf6e346929aaf4f5eaacec003bfa3f56462d6c874b41ef2f38795'
  },
  {
    id: 'whisper-small',
    repo: 'handy-computer/whisper-small-gguf',
    revision: 'c0214bd34be9296695486f838e0142f900803159',
    file: 'whisper-small-Q8_0.gguf',
    bytes: 269751136,
    sha256: '9b9c8811bbcc82a7766f0fb0925614bdacb0923b2cc630daeac17108b655b860'
  }
]

export const DEFAULT_VOICE_MODEL: VoiceModelId = 'parakeet-v3'

export function voiceModel(id: VoiceModelId): VoiceModel {
  const m = VOICE_MODELS.find((x) => x.id === id)
  if (!m) throw new Error('Forge doesn’t know that voice model.')
  return m
}

export const modelUrl = (m: VoiceModel): string =>
  `https://huggingface.co/${m.repo}/resolve/${m.revision}/${encodeURIComponent(m.file)}?download=true`

export const modelPath = (m: VoiceModel, dir = VOICE_DIR): string => join(dir, m.file)

/** The checksum in the form downloadVerified checks: `sha256-<base64>`. */
export const integrityOf = (m: VoiceModel): string =>
  `sha256-${Buffer.from(m.sha256, 'hex').toString('base64')}`

/** Mac, Windows x64 and Linux: the systems the speech engine ships for. */
export function voiceSupported(platform = process.platform, arch = process.arch): boolean {
  return ['darwin-arm64', 'darwin-x64', 'win32-x64', 'linux-x64', 'linux-arm64'].includes(
    `${platform}-${arch}`
  )
}
