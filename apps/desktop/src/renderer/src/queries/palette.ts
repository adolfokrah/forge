// Main-process calls the command palette makes that no other query covers.

/** Opens the project's preview in the default browser. */
export function openPreviewInBrowser(projectId: string): void {
  void window.forge.preview.openInBrowser(projectId)
}
