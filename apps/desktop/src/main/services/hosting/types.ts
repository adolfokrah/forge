/** A site's server code, ready to send to Forge Cloud. */
export interface WorkerBuild {
  mainModule: string
  modules: WorkerModule[]
  compatibilityDate: string
  compatibilityFlags: string[]
  assetsConfig: Record<string, unknown> | null
  /** Connections the site's code asks for (Next.js: ASSETS, IMAGES, a link to itself). */
  bindings?: {
    assets: string | null
    images: string | null
    self: string[]
    vars: Record<string, string>
  }
}

/** One file of the server code; wasm is sent as base64, the rest as text. */
export interface WorkerModule {
  name: string
  type: 'esm' | 'wasm' | 'text' | 'json'
  content: string
}

/** What a build produced: the folder to upload, and server code when there is some. */
export interface Built {
  /** The public files. */
  assets: string
  /** The project folder itself (a plain HTML site): its own files for Forge and the AI stay out. */
  asIs?: boolean
  /** The site's server code, when it has one (TanStack Start, Vite + Hono). */
  worker: WorkerBuild | null
}

/** A public file to upload. */
export interface Asset {
  path: string
  file: string
  hash: string
  size: number
}
