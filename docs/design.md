# Design Notes

Visual and layout rules for belizekids.org. Use this when changing UI so the bugs below do not return.

## Brand

- Primary green: `#16784C` (`belize-green` / `belize-blue` — they currently share this value)
- Teal: `#0F766E`
- Gold/coral: `#8A6500` / `#C88A04`
- Headings use Montserrat. Body uses Inter.
- Do not force every heading to brand green in global CSS. Green-on-green headings on tinted cards become unreadable. Set color per surface (`text-white` on green panels, `text-gray-900` or `text-belize-green` on light panels).

## Layout rules

- The navbar is `fixed`. Page heroes and legal pages need enough top padding (`pt-24`–`pt-32`) so titles clear it.
- Cover photos must use a sized parent (`aspect-*`, `h-52`, `absolute inset-0`) plus `object-cover`. Do not set a global `img { height: auto }` — it overrides `h-full`.
- Do not apply `min-width: 44px; min-height: 44px` to every `a` and `button`. That stretches footer links, logos, and icon buttons. Use Button sizes or `.touch-target` instead.
- Floating stat chips on hero images must sit **inside** the photo, not hang off the corner. Parent overflow is clipped on mobile.
- Mobile sheet close control needs header `pr-14` so it does not cover the logo.

## Patterns to avoid

- Fake progress bars at 100% (partnerships are labels, not metrics).
- Fundraiser bars over 100% width. Cap the bar at 100% and show a “goal reached” label.
- Dead buttons (for example “View All Projects” without a `Link`).
- “Visit our main website” CTAs that loop back to the same origin.
- `object-contain` photos with white captions over letterboxed gray.

## Last visual pass (2026-08-30)

Fixed contrast on green panels, mobile tap-target overflow, hero clipping, privacy/terms overlap with the navbar, classroom fundraiser bar, partnership cards, and cover-image cropping.

Follow-up from the live visual pass:
- Homepage contact is a first-party form with a required “Nature of inquiry” field. Keep Typeform `Zovvt0T2` as a fallback link only — its message field is optional, so the embed is not enough.
- Coming soon / clinic empty states use the same mint surfaces as the rest of the site instead of bare gray boxes.

## Second visual pass (2026-12-24)

- Use `public/images/belize-kids-logo.png` (transparent) on the site. The older logo file has a white box that shows on tinted headers.
- `Button` already adds the gap and sizes its icon. Do not add `mr-2`, `ml-2` or icon sizes inside it.
- The Tailwind typography plugin is not installed, so `prose` classes do nothing. Use `space-y-*` or `.content-sections` for long text.
- Do not put `card-hover` on a `Reveal`. The reveal transform cancels the hover. Put it on an inner element.
- Use `.tap-area` to enlarge the tap target of a small text link without moving the layout.
- The projects page follows the screen size (list on phones, grid above) until the visitor picks a view.
- Keep `501(c)(3)` in a `whitespace-nowrap` span.
