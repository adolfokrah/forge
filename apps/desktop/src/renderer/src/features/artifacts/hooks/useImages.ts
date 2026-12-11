import { useState } from 'react'
import type { ArtifactFrame } from '@shared/models'
import { useArtifactAssets } from '@renderer/queries/artifacts'
import type { Chip, DropOn, Hit, Rect } from '../types'

/** The Images panel (from the dock): drag the site's images onto frames, or click one. */
export function useImages({
  projectId,
  active,
  setDropOn,
  hitAt,
  pictureOf,
  askWith
}: {
  projectId: string
  active: boolean
  setDropOn: (d: DropOn | null) => void
  hitAt: (f: ArtifactFrame, x: number, y: number) => Promise<Hit | null>
  pictureOf: (frameId: string, rect: Rect | null) => Promise<Uint8Array | null>
  askWith: (
    list: { id: string; name: string }[],
    text: string,
    pictures?: boolean,
    extra?: Chip[]
  ) => Promise<void>
}): {
  imagesOpen: boolean
  setImagesOpen: React.Dispatch<React.SetStateAction<boolean>>
  assets: { path: string; url: string; frames: boolean }[] | undefined
  assetInto: (a: { path: string; url: string }, f: ArtifactFrame, where?: string) => void
  dropAsset: (
    a: { path: string; url: string },
    f: ArtifactFrame,
    at: [number, number]
  ) => Promise<void>
} {
  // The Images panel (from the dock): drag the site's images onto frames.
  const [imagesOpen, setImagesOpen] = useState(false)
  /** Images and videos frames can use: the site's own and those saved for frames. */
  const assets = useArtifactAssets(projectId, active)
  const assetInto = (a: { path: string; url: string }, f: ArtifactFrame, where?: string): void =>
    void askWith(
      [f],
      `Use this image here${where ? `, ${where}` : ', where it fits best'}.`,
      true,
      [
        {
          selector: a.path,
          tag: 'site-image',
          text: a.path.split('/').pop() ?? a.path,
          html: '',
          image: new Uint8Array(),
          frame: f.id
        }
      ]
    )
  /** Dropped: replace the image under the pointer, or use the image at that spot. */
  const dropAsset = async (
    a: { path: string; url: string },
    f: ArtifactFrame,
    [x, y]: [number, number]
  ): Promise<void> => {
    setDropOn(null)
    const hit = await hitAt(f, x, y)
    const asset = {
      selector: a.path,
      tag: 'site-image',
      text: a.path.split('/').pop() ?? a.path,
      html: '',
      image: new Uint8Array(),
      frame: f.id
    }
    if (!hit?.selector || hit.selector === 'body') return assetInto(a, f)
    const picture = hit.rect ? await pictureOf(f.id, hit.rect) : null
    const spot = {
      selector: hit.selector,
      tag: hit.tag ?? 'div',
      text: hit.text ?? '',
      html: hit.html ?? '',
      image: picture ?? new Uint8Array(),
      frame: f.id
    }
    void askWith(
      [],
      hit.image ? 'Replace this image with the new one.' : 'Use this image here.',
      false,
      [spot, asset]
    )
  }
  return { imagesOpen, setImagesOpen, assets: assets.data, assetInto, dropAsset }
}
