// Neon file storage: S3-compatible buckets on the project's Neon branch. Forge sets them up
// with the person's Neon API key (Keychain) and gives the site only a key that can read and
// write this branch's files. The Neon tab's Storage section uses the API key here, in the
// main process; nothing in the renderer or the site ever sees it. Each concern lives in its
// own module; this file gathers them for callers.

export { STORAGE_ENV, bucketNames, neonHost, matchesSearch } from './storage-logic'
export { context, type Context, type Found } from './neon-branch'
export { useCurrentNeonProject, storageStatus, setUpStorage, ensureStorage } from './storage-setup'
export { listFiles, fileThumbnail, saveFile, uploadFile, deleteFile } from './storage-files'
