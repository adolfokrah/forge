// A modern iPhone's proportions (a 6.3-inch Pro): the device is 71.5 × 146.6 mm, the screen
// 402 × 874 points with a 19.5:9 shape. The tour draws one this wide on screen.

/** The device's width on screen (pixels). */
export const IPHONE_WIDTH = 262
/** The frame and bezel around the screen (pixels on screen). */
export const IPHONE_FRAME = 4
export const IPHONE_BEZEL = 5
/** The screen in points, as an app is laid out. */
export const IPHONE_POINTS = { width: 402, height: 874 }

/** The device's size on screen, and the screen's: width, height, and the scale from points. */
export function iphoneSize(width = IPHONE_WIDTH): {
  device: { width: number; height: number; radius: number }
  screen: { width: number; height: number; radius: number; scale: number }
} {
  const inset = IPHONE_FRAME + IPHONE_BEZEL
  const screenWidth = width - inset * 2
  const scale = screenWidth / IPHONE_POINTS.width
  const screenHeight = IPHONE_POINTS.height * scale
  // The display's corners are about 14% of its width; the device's follow them out.
  const screenRadius = screenWidth * 0.14
  return {
    device: { width, height: screenHeight + inset * 2, radius: screenRadius + inset },
    screen: { width: screenWidth, height: screenHeight, radius: screenRadius, scale }
  }
}
