---
name: forge-app-ui
description: Use when building app screens rather than marketing pages, such as dashboards, admin panels, booking systems, forms, tables, settings, sign-in or any tool people use repeatedly. Produces calm, dense, professional interfaces.
---

# Apps are tools: calm, clear, fast

Marketing pages persuade; apps get work done. People return to an app daily, so restraint matters more than personality.

## Structure

- Clear navigation: a sidebar (desktop) or bottom bar / menu (mobile) with plain labels. The current page is obvious.
- One page title, a short line of context, then the content. Primary action top-right of the content area.
- Use tables for lists people compare or act on (orders, bookings, customers): aligned columns, numbers right-aligned with tabular figures (`tabular-nums`), sticky header, sortable where useful, row actions on the right.
- Use cards only for genuinely separate objects. Don't turn every metric into a "hero stat card"; show the 2-4 numbers that matter with what changed and compared to when.

## Visual system

- Neutral surfaces, one brand colour for primary actions and selection, semantic colours (green success, amber warning, red error) only for status, always with an icon or text too.
- System font or one clean sans (Inter, Geist, IBM Plex Sans) is right here. 14-15px base for dense tools, 16px for consumer apps.
- 4/8px spacing grid, consistent control heights (32-40px), one corner radius, subtle 1px borders instead of shadows.
- No gradients, glass effects, or glow in app chrome.

## Every screen has all its states

- **Loading:** skeletons shaped like the content (not a full-page spinner).
- **Empty:** what will appear here, and the button to create the first one.
- **Error:** what went wrong in plain words and how to retry.
- **Success:** a short toast or inline message, not a modal.
- Long text truncates gracefully; huge numbers and long names don't break layouts.

## Forms

- Labels above inputs, helper text below, errors inline in red with the fix.
- Group related fields; one column on mobile.
- Primary button says the action ("Save booking"); disable while submitting and show progress.
- Destructive actions are secondary-styled red and ask to confirm inline or in a small dialog naming what will be deleted.

## Accessibility and feel

- Keyboard reachable, visible focus rings, `aria-label` on icon-only buttons, 44px touch targets on mobile.
- Transitions 150ms; nothing bounces.
- Works at 375px wide: tables become stacked rows or scroll inside their container, never the whole page sideways.
