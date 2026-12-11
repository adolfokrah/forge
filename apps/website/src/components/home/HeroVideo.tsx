import { useHeroVideo } from '../../hooks/useHeroVideo'

/**
 * Forge sketching three hero layouts for a sneaker shop on the Artifacts board; the person
 * picks one, retypes its headline, Forge builds it, and they publish it at their own domain
 * (recorded from apps/website/scenes).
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
        aria-label="Someone picks a sneaker shop's hero and asks Forge for three different layouts; Forge sketches them on the Artifacts board, they pick the big flex layout, retype its headline, Forge builds it into the live preview, and they publish the shop at its own domain"
      >
        <source src="/hero/hero.mp4" type="video/mp4" />
        <source src="/hero/hero.webm" type="video/webm" />
      </video>
    </div>
  )
}
