// Words that depend on the person's computer, so Forge reads naturally on each.
const platform = typeof window !== 'undefined' ? window.forge?.app?.platform : undefined

export const IS_MAC = platform === 'darwin'
/** "Mac" or "computer", as in "this Mac". */
export const COMPUTER = IS_MAC ? 'Mac' : 'computer'
/** The file manager: Finder, File Explorer or Files. */
export const FILE_MANAGER = IS_MAC ? 'Finder' : platform === 'win32' ? 'File Explorer' : 'Files'
/** Where deleted files go. */
export const TRASH = platform === 'win32' ? 'Recycle Bin' : 'Trash'
/** The operating system's name, for "Match macOS". */
export const OS_NAME = IS_MAC ? 'macOS' : platform === 'win32' ? 'Windows' : 'your system'
