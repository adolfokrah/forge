import { useHeroVideo } from '../../hooks/useHeroVideo'

/**
 * One chat for Strada, a sneaker shop: Forge sketches hero layouts on the Design board, the
 * chosen one becomes the website, then a mobile app tried on a phone, then a promo ad in
 * Motion (the desktop app's hero clip, recorded from apps/website/scenes).
 * Loops; with reduced motion it rests on the poster.
 */
export function HeroVideo(): React.JSX.Element {
  const { video } = useHeroVideo()
  return (
    <div className="overflow-hidden rounded-xl border border-line shadow-[0_40px_120px_-40px_rgb(0_0_0/0.9)]">
      <video
        ref={video}
        className="hero-video"
        muted
        loop
        playsInline
        preload="metadata"
        poster="/hero/hero-poster.jpg"
        aria-label="In one chat, someone asks Forge for hero layouts for Strada, a sneaker shop: Forge sketches three on the Design board, the one they pick becomes the website, then Forge makes a mobile app they open on a phone, and a 15-second promo ad that plays in Motion"
      >
        <source src="/hero/hero.mp4" type="video/mp4" />
        <source src="/hero/hero.webm" type="video/webm" />
      </video>
    </div>
  )
}
