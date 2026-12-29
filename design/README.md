# Portfolio design

## Preview the current branch

After [local setup](../README.md#run-locally), run `pnpm design` from the repository root. Open [English](http://127.0.0.1:4321/en) or [中文](http://127.0.0.1:4321/zh). The `design` launch configuration runs the same command.

The preview uses the app’s React components, routes, styles, local fonts and assets. Changes refresh as you edit. It shares the development build directory with `pnpm dev`, so run one at a time per checkout. The Next.js badge is hidden for design review.

Local settings apply. [Chat](../docs/CHAT.md) and email can contact live services when configured. Review layout without submitting either form. To check production loading and prefetch behavior, run `pnpm build` followed by `pnpm start` on port 3000.

## Where to edit

| Area | Source | What to preserve |
| --- | --- | --- |
| Layout | [Global CSS](../app/globals.css), [section styles](../app/styles/), [header](../components/layout/header.tsx) | Typography sets the grid. Align the sticky header, content and footer to the same hairlines. |
| Home | [Sections](../components/sections/), [footer](../components/layout/footer.tsx) | Hero, skills, selected work, experience, education, contact and footer. Keep the design credit visible. |
| Work | [Project previews](../components/projects/project-shot.tsx), [gallery](../components/projects/gallery.tsx), [lightbox](../components/projects/gallery-lightbox.tsx), [image widths](../lib/image-widths.ts) | Reuse the decoded preview on the detail page. Preserve the 8:5 gallery, swipe, arrows and progressive zoom. |
| Navigation | [Language switch](../components/layout/lang-switch.tsx), [reading position](../components/layout/reading-position.ts), [prefetch policy](../components/layout/prefetch.ts) | Keep the section, expanded roles and selected screenshot across language changes and chat returns. |
| Chat | [Hero prompt](../components/chat/twin-window.tsx), [chat view](../components/chat/chat-view.tsx), [messages](../components/chat/chat-messages.tsx), [composer](../components/chat/chat-composer.tsx), [session](../components/chat/use-chat-session.ts) | Below 640px, align the koi under the theme and close buttons. The title and status share one cell. From 640–759px, stack the koi above chat if the viewport is taller than 600px. Otherwise use the L3 split on tablets and desktops. Keep the floating shortcut clear of forms. |
| Copy | [Public facts](../content/), [interface text](../messages/) | Update English and Chinese together. Both the portfolio and AI twin use the same profile. |

## Layout and typography

Use square corners, 1px rules and the named theme colors. The maximum page width is 1440px. The content width `C` excludes both gutters. The hero font size `f` sets the grid offsets measured from the left content edge.

| Viewport | Gutter | Hero size | L1 | L2 | L3 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Below 640px | 16px | C ÷ 6.034 | 0.989 f | 2.259 f | 4.107 f |
| 640–1023px | 24px | 0.127 C | 1.444 f | 2.432 f | 3.702 f |
| 1024px and up | 40px | 0.103 C | 1.444 f | 2.432 f | 3.702 f |

The [header](../app/styles/site.css) uses a 48px unit, reduced to 44px below 375px. Section links switch to the menu below 861px. Keep the 1px header rule in anchor offsets.

The [hero](../components/sections/hero.tsx) uses Archivo 800 with −0.06em tracking, 0.73 line height and a weight 200 slash. On larger screens, the E in Web and Engineer align at L2. On phones, Engineer starts at L1 and the B ends at L3. Keep the pixel G at the lower right of the intro, sized 52, 64 and 98px from phone to desktop.

When display words or font metrics change, measure the glyph edges at the actual weight and tracking. Divide the target grid distance by the measured distance in em to solve the new font size. Check the corresponding variables in `.page > *` and the [education override](../app/styles/career.css).

| Heading | Desktop | Tablet | Phone |
| --- | --- | --- | --- |
| Selected work | 0.7425 f | 0.7425 f | C ÷ 4.986 |
| Skills | 0.5268 f | 0.5268 f | C ÷ 8 |
| Experience | 1.4288 f | 1.2446 f | C ÷ 6.185 |
| Education | L3 ÷ 2.69 | L2 ÷ 2.026 | C ÷ 5.613 |
| Footer name | 1.1207 f | 1.1207 f | 1.041 f |

## Themes and languages

- Use `bg`, `fg`, `panel`, `well`, `rule`, `muted` and `dot` from [the theme tokens](../app/globals.css). Use `signal` for large type and fills, and `signal-text` for small blue text. In dark mode these are `#4352ff` and `#6874ff`. Follow the system theme until the visitor chooses one.
- Keep [fonts and OFL notices](../app/fonts/) together. Archivo sets the Latin grid, JetBrains Mono draws ASCII and terminal text, and the Noto Sans SC 900 subset covers Chinese headings. Check new Chinese heading characters against the subset, including Education.
- The hero uses an [embedded Archivo subset](../app/fonts/archivo-hero.css). Regenerate it for new uppercase letters or a font update, keeping the thin slash. Test both locales with the full Archivo file blocked. Other Latin text still uses optional display and [local fallback metrics](../app/globals.css).
- Keep the English headline as a graphic in both languages. Supply a localized accessible heading. On Chinese sections, pair each English display graphic (`aria-hidden`, `lang="en"`) with a Chinese `h2`. Use `zh-CN`, system body fonts and the Chinese line heights. Avoid negative tracking on Chinese text.
- The header aligns EN at 16px and 中文 at 12px, raised 1px. Both appear about 11px tall. Keep form fields at least 16px on iOS.

## Artwork and interaction

- The [koi engine](../lib/koi/) draws the solid and outlined fish inside a brushed ring. The HTML poster and first frame share a pose. The animation starts independently of React, takes 26 seconds per idle lap and pauses offscreen or in a hidden tab.
- The [portrait](../components/artwork/koi-figure.tsx) loads eagerly at browser-selected priority. A ready photo can appear before the first moving frame. Keep cancellation, retry, alt text and the return to swimming available.
- Keep [fixed ASCII scenes](../lib/ascii/scenes.ts) deterministic. Edit originals in [public](../public/) and their content references. The [asset generator](../scripts/marks.ts) builds the shared logo sheets and small placeholders for extra gallery slides.
- Prepare low-priority previews near each project. Data Saver and 2G keep native lazy loading. Reuse seen previews eagerly on return. Cap previews at 1040px and zoom at 1920px or the original width, whichever is smaller.
- Keep the document, LinkedIn and WeChat icons [inline](../components/ui/interface-icons.tsx). Prepare the QR code as the WeChat button approaches the viewport.
- Respect reduced motion. Keep the koi still and suppress decorative animation. Preserve visible keyboard focus, native disclosures, descriptive controls, dialog dismissal and new-tab announcements.

## Review workflow

1. Work on a task branch. For competing concepts, use separate branches or worktrees so each version renders real routes and data.
2. Check both languages and themes. Start with a 390px phone and a 1440px desktop. Check 768px and nearby breakpoints when changing the grid or navigation.
3. Exercise the affected flow with keyboard and pointer. For example, open [Starlink](http://127.0.0.1:4321/en/work/starlink), change languages and return from chat. Inspect the console for hydration errors.
4. Remove temporary experiments and follow the [verification steps](../AGENTS.md#verification). Review locally before publishing.

## History

The layout draws on *Hegia* by Faza Dzikrulloh. Keep the footer attribution and the portfolio’s original wording, artwork and marks. The [Figma captures](https://www.figma.com/design/yOam3gCoyO0uew2262qVq9) document the original design.

The [T3 and T18 prototypes](https://github.com/GeorgeLuo404/AI-Portfolio/tree/checkpoint/t28/design) remain together at `checkpoint/t28`. To inspect them with their shared assets, run `git worktree add --detach ../portfolio-history checkpoint/t28` from the repository root. The historical pages are in `design/` and `design/refactor/` in that checkout.
