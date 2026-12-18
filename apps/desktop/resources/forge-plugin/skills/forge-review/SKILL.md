---
name: forge-review
description: Use at the end of every request that changed what a page looks like or says. A final professional check for AI-generated tells, responsiveness, accessibility and polish; fix what fails before summarising.
---

# Final review: would a good studio ship this?

First refine what you changed with the `impeccable` skill's polish pass (`reference/polish.md`), and its audit for accessibility and responsiveness when you built something new. Then go through the pages you touched. Fix everything that fails, then summarise. Don't mention this checklist to the person.

## 1. AI tells (each one found must be fixed)

- [ ] Purple/blue/pink gradients, gradient text, neon or cyan on black, glowing shadows
- [ ] Glassmorphism or backdrop blur used more than once
- [ ] Centred hero with headline + subheadline + two buttons + decorative blobs
- [ ] The same section shape repeated (heading + 3 identical cards with icons)
- [ ] Cards inside cards; shadows and rounded boxes on everything
- [ ] Every button styled as primary; generic labels ("Get started", "Learn more") repeated
- [ ] Inter/system font alone on a marketing page; monospace as decoration
- [ ] Emoji used as icons or bullets
- [ ] Placeholder or invented content: lorem ipsum, "John Doe", fake testimonials, made-up statistics, fake client logos
- [ ] Banned copy phrases from forge-copy ("elevate", "seamless", "unlock", ...)
- [ ] Bouncy animations, everything fading in on scroll, hover-zoom on every image
- [ ] Pure #000 / #fff everywhere instead of a tinted palette

## 2. Responsive

- [ ] Check widths 375, 768, 1280 and 1600 in your head against the CSS: nothing overflows sideways, nothing is tiny, tap targets at least 44px on mobile
- [ ] Navigation works on mobile (menu opens and closes, current page visible)
- [ ] Images keep their aspect ratio; long words and names wrap

## 3. Accessibility

- [ ] Text contrast at least 4.5:1 (3:1 for large text)
- [ ] One `h1` per page, headings in order, landmarks (`header`, `main`, `footer`, `nav`)
- [ ] Meaningful `alt` text; decorative images `alt=""`
- [ ] Visible focus states; everything works with the keyboard; icon buttons have labels
- [ ] `prefers-reduced-motion` respected

## 4. Finish

- [ ] Page `<title>` and meta description are specific to the business; favicon set
- [ ] Links go somewhere real (no `href="#"` left), forms do something or clearly say what happens
- [ ] Consistent spacing scale, one radius family, one icon set, at most two font families
- [ ] Images sized sensibly (no 4000px photos for a 400px slot), below-the-fold images lazy-loaded
- [ ] No console errors or TypeScript errors in what you changed

In your summary, mention any content the person should replace with their own (photos, prices, opening hours, testimonials).
