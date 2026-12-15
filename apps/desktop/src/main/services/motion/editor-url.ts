// The editor's address: the preview server on this computer only, Forge's theme, and the
// video to open (the server names a project after its folder).

/** The address of the editor for one video. */
export function editorUrl(port: number, videoId: string, theme: 'light' | 'dark'): string {
  return `http://127.0.0.1:${port}/?theme=${theme}#project/${encodeURIComponent(videoId)}`
}

/** The address the server answers on once it's up. */
export function readyUrl(port: number): string {
  return `http://127.0.0.1:${port}/__hyperframes_config`
}
