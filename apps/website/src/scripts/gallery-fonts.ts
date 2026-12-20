/**
 * Switches the example sites to their display fonts (Instrument Serif, Archivo Black)
 * once the gallery is near the screen. Until then nothing uses those fonts, so the
 * browser doesn't download them with the first screen.
 */
export function startGalleryFonts(): void {
  const gallery = document.getElementById('examples')
  if (!gallery) return
  const io = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return
      io.disconnect()
      gallery.classList.add('fonts-on')
    },
    { rootMargin: '800px 0px' }
  )
  io.observe(gallery)
}
