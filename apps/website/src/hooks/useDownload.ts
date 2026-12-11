// Starts a file download without leaving this page. Sending the page itself to the
// file's address can leave a blank page where the browser won't download it there.
export function startDownload(url: string): void {
  const frame = document.createElement('iframe')
  frame.hidden = true
  frame.src = url
  document.body.appendChild(frame)
  setTimeout(() => frame.remove(), 60_000)
}

/** Starting downloads from this page, for the download links' clicks. */
export function useDownload(): { startDownload: typeof startDownload } {
  return { startDownload }
}
