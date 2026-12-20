// Lets .astro files use the custom client:afterpaint directive (see after-paint.ts).
import 'astro'
declare module 'astro' {
  interface AstroClientDirectives {
    'client:afterpaint'?: boolean
  }
}
