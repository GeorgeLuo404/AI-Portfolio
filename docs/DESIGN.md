# Design

George approved the original design in T3. The [T18 prototype](../design/refactor/index.html) records the approved revisions to the bilingual site, including the Split case studies and chat and the Flight email form. The older Figma captures document the original typography and grid.

- **Figma:** [George Luo portfolio design](https://www.figma.com/design/yOam3gCoyO0uew2262qVq9), with Foundations, English, and Chinese pages.
- **Prototype:** `design/`, the source the Figma frames are captured from. Run it with the `design` entry in `.claude/launch.json`, or `python3 -m http.server 4321 --directory design`, then open `index.html`, `zh.html`, or `foundations.html`.

The Figma frames are captured from the HTML, so they're editable layers but not linked components or variables. Change the HTML first, then capture again. Figma's Starter plan limits MCP tool calls, captures and their status checks included, so the file is meant for review and comments rather than as a component library. Capture one page at a time in a browser tab that's in front: a tab in the background doesn't send its capture. The recapture on 2026-11-10 reached the limit before it could delete five empty text layers that the capture left beside the frames, so delete those by hand.

## Direction

The layout follows "Hegia – Personal Website for Developer", a Dribbble concept by Faza Dzikrulloh, as closely as George asked on 2026-11-05. Its designer describes it as a portfolio for developers "who see code as a form of architecture": a minimal grid, oversized type, monochrome surfaces with electric blue, and a tree as a metaphor for deep foundations.

| We follow | We make our own |
| --- | --- |
| The composition of every section, from the hero grid to the footer | All artwork: two koi drawn in characters in place of the shot's tree, pond ripples, ASCII objects for projects |
| Giant uppercase headings in a staircase, letters on the grid lines | All wording, written for job hunting rather than selling services |
| Electric blue on white and black, hairline cells, tag chips | The logo mark and pixel icons |
| A dark accordion, a braced call to action, a giant footer name | An AI twin in the hero, in place of the shot's website preview |

The footer credits the designer: "Layout after Hegia, a concept by Faza Dzikrulloh".

Principles:

1. **Type is the structure.** The vertical grid lines are measured from the hero headline's letters, and every other display heading is sized so its letters land on them.
2. **Motion.** The same two koi swim in the hero and the chat. Project pages use a pair of ASCII jellyfish. Respect reduced motion throughout.
3. **Pictures made of characters.** ASCII and pixel art stay sharp, light, and the same in both languages and themes.
4. **Lines carry meaning.** Hairlines mark the grid and the cells. Chips state facts. No shadows, gradients, or rounded cards.
5. **Chinese is designed, not translated.** English display words stay as graphics, and a Chinese heading carries the meaning.

## Sections

In page order:

| Section | Content |
| --- | --- |
| Navigation | Logo mark and name, section links, EN/中文 switch, theme switch, "Ask my AI twin". Sticky. A menu on phones. |
| Hero | "AI / Web Engineer" in giant type on the grid, three chips in a staircase, a short intro that highlights the role, the logo mark in the intro's bottom-right corner, two koi circling in a brushed ring on a dotted field with a button that trades them for George's photo, a statement box, and the AI twin window standing in a small room drawn in perspective |
| Skills | Centered heading and word stack, pixel decorations, and a grid of 35 tools with Coding Agents on solid blue |
| Selected work | Four alternating project rows, Details and available source links, and a centered GitHub link below |
| Experience | Oversized heading with résumé, LinkedIn and GitHub chips, followed by a career timeline and expandable roles |
| Education | Separate timeline and expandable entries including the Cracow exchange |
| Contact | Two-line hiring question in braces over faint ripples, with email, WeChat dialog and AI twin buttons |
| Footer | George Luo, the email form and ASCII paper plane, followed by site links, profiles, contact details, credit and language links. Without mail configuration, the still koi return and Contact links directly to email. |

The hero headline reads "AI / Web Engineer" on both pages, with "AI / Web" over "Engineer" and a thin slash between AI and Web. On the Chinese page the English headline is a graphic. Screen readers get the Chinese heading “AI 应用开发工程师（全栈）”, which also appears highlighted in the introduction. The English introduction uses “AI and web engineer”. The second chip reads “Full-stack” in English and “全栈开发” in Chinese.

## Hero art

Two koi circle each other clockwise inside a brushed ring, drawn in characters: one in solid ink and one in outline. They stand for George's sign, Pisces, and together they make a yin-yang, which Chinese often calls 阴阳鱼, yin-yang fish. Each head circles close to the center and the body spirals out behind it, so the two lie head to tail, each tail curling around to meet the other fish's head. Following George's line-drawing reference, the fish are drawn side on, with their bellies to the ring and their backs facing each other across the S-curve. Each has an eye in the other fish's color, which doubles as one of the yin-yang's dots, a gill line, and scales. Its fins are small: pectoral, pelvic, and anal fins hang from the belly toward the ring, and a low dorsal fin runs along the back. The tail fans out smoothly from the body into two soft points, with fine streaks along it, and sways as the fish swims. On the solid fish it's as dark as the body. The animated grid uses up to 180 columns. The ring scales with the shorter side, with about 100 columns or 60 rows across that side. This keeps its density similar when the window gets narrower. The characters take the ink color, so the two fish swap colors when the theme changes.

- **Idle:** the koi swim a lap every 26 seconds, bending as they go and paddling their fins. The ring turns with them: it swells just behind each tail, runs dry between them, and its edge drifts as it turns. Faint ripples spread out from the ring. The dot grid runs through the whole picture and is hidden only behind the fish.
- **Show my face (我长啥样)** sends the koi swimming off in opposite directions as the ring fades. George's portrait fades in and the caption switches to his name.
- **Show koi (看锦鲤)** brings back the water from the center. The ring brushes itself on again and the koi swim in from opposite sides, curling into the yin-yang.
- **The photo** shows George, his thumbs-up and the coast behind him in black and white. The metadata is stripped. The browser can fetch the responsive portrait at low priority as soon as it reads the HTML. If the visitor presses the button before the photo is ready, the fish keep swimming and the button shows a loading message. Press again to cancel the reveal. A failed download leaves the koi visible and the button available to retry.
- **Sources:** the koi are drawn from scratch in code. George's reference images, a brush yin-yang, a black-and-white koi painting, and a line drawing with long fins, set the mood only. Nothing is traced or converted from them.

JetBrains Mono uses separate glyphs for adjacent punctuation. The T22 subset retains all 229 encoded characters, their advances and the variable weight axis. To reproduce it, use FontTools 4.62.1 with the original file from `checkpoint/t21` and retain the OFL notice in `app/fonts/`.

```sh
git show checkpoint/t21:app/fonts/jetbrains-mono-latin-wght.woff2 > /tmp/portfolio-mono.woff2
pyftsubset /tmp/portfolio-mono.woff2 --unicodes='*' --layout-features='ccmp,frac,locl,kern,mark,mkmk' --name-IDs='*' --no-recalc-timestamp --flavor=woff2 --output-file=app/fonts/jetbrains-mono-latin-wght.woff2
```

## Grid from type

The hero headline sets the grid. Its size `f` is a share of the content width, and every vertical line is a letter edge measured in em of `f`. The letters were measured in Archivo 800 at −6% tracking, with the slash in Archivo 200.

| Line | Desktop and tablet | What lands on it |
| --- | --- | --- |
| L0 | 0 | The A of "AI" |
| L1 | 1.444em | The top corner of the W |
| L2 | 2.432em | The stems of the E in "Web" and the E that starts "Engineer", which stack exactly |
| L3 | 3.702em | The ends of the B and the N, whose stems also stack at 3.069em |

"Engineer" is indented 2.356em, and line 1 is pulled 0.008em left so the A sits on L0.

Phones keep “AI / Web” on one line with the right edge of the B on L3 (4.107em). “Engineer” starts on the second line with its E on L1 (0.989em).

Other display headings are solved against these lines:

| Heading | Size | Letters on the lines |
| --- | --- | --- |
| Selected work | `0.7425 f`, Archivo 500 | The D ends on L3 and “Work” hangs from the stem of the T. On phones use `C / 4.986` and hang “Work” from the second E. |
| Skills stack | `0.5268 f`, Archivo 500 | Centered over the gallery. On phones use `C / 8` and wrap after Full-stack. |
| Experience | `1.4288 f` | The R stands on L3. Tablets: `1.2446 f`, with the second E on L2. Phones: full width. |
| Education | `L3 / 2.69` | The C ends on L3. Tablets use `L2 / 2.026` and phones use `C / 5.613`. |
| Footer name | `1.1207 f` | “Luo” starts on the stem of the R in “George”, on L2 |

If a heading's words change, measure the new letters and solve its size again. The prototype's `?grid` option draws the lines in red on top of everything, which makes a miss easy to see.

## Tokens

### Color

| Name | Light | Dark | Use |
| --- | --- | --- | --- |
| Signal | `#1B2BFF` | `#4352FF` | Display type, fills, chips. Dark is 3.9:1 on black, so large text only. |
| Signal text | `#1B2BFF` | `#6874FF` | Small blue text. 7.4:1 on white, 5.5:1 on black. |
| Ink and paper | `#000000` on `#FFFFFF` | `#FFFFFF` on `#000000` | Text and background |
| Panel | `#F4F4F4` | `#121212` | Chips, the statement box, the header button, the contact panel |
| Well | `#D7D7D7` | `#161616` | Project image wells. Light was `#E9E9E9` until 2026-11-10, now the concept's grey. |
| Rule | `#E6E6E6` | `#242424` | Grid lines and borders |
| Muted | `#6E6E6E` | `#8F8F8F` | Secondary text. 5.1:1 and 6.5:1. |
| Dot | `#D2D2D2` | `#2E2E2E` | The dotted field behind the koi |

The page follows the system theme until the visitor chooses one in the header. Experience, Education, Contact and the footer all use the active theme.

### Type

All fonts are OFL. Production self-hosts them with `next/font/local` from `app/fonts/`, because remote fonts break the mainland reachability rule. The files are Fontsource's builds of the Google Fonts versions (Archivo variable, latin subset). The grid depends on Archivo's exact metrics, so check the letter edges against the grid lines when the hero is built (T8), and re-measure if the font changes.

| Style | Font | Size | Line height | Tracking | Notes |
| --- | --- | --- | --- | --- | --- |
| Display | Archivo 800 | From the grid table | 0.73 | −6% | Uppercase |
| Section heading | Archivo 500 | From the grid table | 1 | −3% | Uppercase, "Selected work", as in the concept |
| Slash | Archivo 200 | Same as its headline | | | Joins the halves of the hero headline |
| Word stack | Archivo 500 | `0.5268 f` | 0.82 | −4% | Uppercase, skills |
| Statement | Archivo 500 | 26px | 1.3 | −1.5% | Hero statement box |
| Intro | Archivo 400 | 19px | 1.45 | 0 | Hero intro |
| Aside | Archivo 500 | 24px, 20px on tablets, 18px on phones | 1.3 | 0 | Beside a section heading. Chinese at 1.6 |
| Title and year | Archivo 500 | 30px, 26px on tablets, 24px on phones (the year 18px) | 1.15 | −2% | Project rows |
| Lead | Archivo 400 | 18px, 17px below desktop | 1.45 | 0 | A project's summary, in ink |
| Part | Archivo 400 | 16px, 15px below desktop | 1.5 | 0 | What George did, in signal text |
| Body | Archivo 400 | 15px to 17px | 1.55 | 0 | |
| Chip | Archivo 500 | 15px in the hero, 13px elsewhere | 1 | +3% | Uppercase. Muted chips are Archivo 400, 12px, 26px tall |
| Button | Archivo 600 | 12px | 1 | +5% | Uppercase, 36px tall, 44px on phones |
| Large button | Archivo 500 | 14px | 1 | +2% | Uppercase, 40px tall. A project's links |
| Terminal | JetBrains Mono 500 | 14px | 1.4 | 0 | AI twin and chat only |
| ASCII | JetBrains Mono 500, 800 for the koi | Box width ÷ columns ÷ 0.6 | 1 | 0 | Sized to fill its box |
| Chinese heading | Noto Sans SC 900 | `clamp(26px, 2.5vw, 36px)` | 1.25 | +2% | |
| Chinese body | System font | 17px | 1.75 | 0 | PingFang SC, Microsoft YaHei, Noto Sans CJK SC |

### Layout

| Width | Range | Designed at | Margin | Headline `f` |
| --- | --- | --- | --- | --- |
| Desktop | 1024px and up | 1440 | 40px | 10.3% of the content width |
| Tablet | 640–1023px | 768 | 24px | 12.7% of the content width |
| Phone | Below 640px | 390 | 16px | Content width ÷ 6.034 |

The page is at most 1440px wide. Content sits between two hairlines inset by the margin, and those lines run the full height of the page. The hero has lines at L1, L2, and L3; Selected work and Experience have L3; the skills stack has all three; the footer name has L2. On tablets and phones, where content stacks, the lines stop at their heading.

### Motion

- The hero opens with a still pair of koi. The first animated frame uses the same pose, then the fish ease into their orbit at about 24 frames a second. They pause while the hero is off screen or the tab is hidden.
- Once the photo is ready, the koi start leaving on request. The photo begins its 800 ms fade about 450 ms into the swim. If the first canvas frame is still pending when the portrait is ready, fade directly to the portrait and keep it visible until the next press. Bringing the fish back after a normal transition takes about 3 seconds. A click during either transition jumps to its end and turns back.
- Until someone first presses the art button, two square ripples run out from it every 3.2 seconds, starting 1.6 seconds after load.
- The AI twin's caret blinks.
- With reduced motion turned on, the koi hold still, the caret stops, the button doesn't ripple, and it swaps the photo with a fade. Accordion rows open instantly. Nothing animates on scroll.

## Components

Keep square corners and 1px borders. Buttons can lift 2px and show a hard-edged shadow on hover when motion is enabled.

- **Chips:** panel (blue text on panel), solid (white on signal), and muted (small grey, for a project's stack and a role's tools).
- **Logo mark:** the pixel G on a signal square, 98px on desktop, 64px on tablets, and 52px on phones, on both pages. In the hero it sits in the intro's bottom-right corner, on the frame line and the art's top rule, however long the intro runs.
- The hero highlights the role with regular white text on blue `#1B2BFF`. Keep the phrase together. The intro spans up to 32em at 19px on desktop and 16px below 1024px.
- Place the photo toggle on the left and the figure caption on the right of one row. The row sits above the koi on desktop and below them on phones. Show the count under the caption when space is tight. Count nonblank characters, including the ring and waves. Start with the poster’s count and sample the first swimming frame after each grid change or return from the photo. Keep that value stable during motion.
- **Buttons:** signal, line, light, and ghost, and a large size for a project's links. Pixel icons only where they add meaning: external link, download, copy, mail, chat.
- **Links to other sites:** a project's links, the profile chips in Experience, and the footer's profiles open in a new tab, so visitors keep their place, and screen readers hear "opens in a new tab". Links within the site and email links open in place.
- **AI twin window:** title and status, a terminal prompt with a blinking caret, three suggested questions, a note that answers can be wrong, and an Ask button. In the hero it stands in a room: lines from the stage corners to the window, a center line, a horizon, a grey panel and a signal panel behind it. `site.js` draws the lines from the window's position.
- **Chat shortcut:** when chat is on, a fixed 48px signal square with the white pixel chat icon sits along the home page's right frame line and clears the device safe area. It opens the chat page in the visitor's language. The three dots hop in turn every two seconds. The motion pauses on hover or keyboard focus and stays off with reduced motion. The footer leaves space for it beside the bottom links.
- The [chat page](CHAT.md) shares the hero’s koi, dots and ripples. The divider meets the header at L3. On phones the language control takes two squares and the theme and close controls each take one.
- **Project row:** as in the concept, the year sits on the frame line with a 16px signal square below it, and the title starts on L1. Then come the lead in ink, George's part in signal text, the stack in muted chips, and, 44px below them, the links as large buttons. The image well is on the other side, with 40px of padding (16px on phones), and the rows alternate. As in the concept, the well stays inside the frame's hairlines, so the margin outside them keeps the page color. It hugs its screen from the top of the row. On desktop a row is as tall as its well, with 40px of page color between rows, so every gap between wells is 40px, as in the concept. Keep a row's text no taller than its well: the text may run up to 16px into the gap, and past that the gaps grow. At 1440 every row fits; below about 1300px wide the text column gets too narrow, and the gaps grow there. No rules run above, between, or below the rows. In flipped rows the year starts 40px in from L3, in line with the screenshots above and below, and the title moves with it: in every row the title starts L1 after the year's left edge, so the gap between them is the same.
- Center More projects under the last project with the official GitHub mark. Link to the repositories tab.
- **Links in the twin's replies:** links in signal text, underlined, with the underline thickening on hover. Links to the home page's sections open them in the same tab; links to other sites open a new tab.
- Show project screens as 240-column pixel art. Fetch the first screenshot eagerly at low priority and let the browser load the rest near the viewport. Keep the artwork visible until the screenshot is ready. Hover and keyboard focus reveal it on desktop. Touch devices show it automatically. Screens open the site or repository directly. Meizu Watch uses its mobile URL at widths up to 820px. Details opens the localized case study with 8:5 previews, swipe and arrow controls for galleries, and a dialog for the original image.
- Career and education entries include local logos, dates, titles and expandable details. The corresponding timeline stays within its section on desktop.
- **Pixel icons:** drawn on 4 to 15 pixel grids in `design/site.js`: mark, chat, send, external, download, mail, copy, plus, minus, down, menu, close, cross, spark, sun, moon, carets, brace, face, fish.
- **ASCII art:** `design/koi.js` draws the koi every frame: a spine that follows each fish's track and spirals out while it circles, a side-on body of tapered capsules whose belly is fuller than its back, small fins along the back and belly, a forked tail fan with streaks, and the turning ring with dry-brush streaks. It also turns the photo into characters with the photo's own crop, and draws the footer's still pair. `design/scripts/render-ascii.mjs` renders the fixed art: pond ripples for the contact panel and small objects for the project wells.

## Chinese

- Set `lang="zh-CN"` on Chinese pages, so browsers use Simplified Chinese glyph shapes.
- Chinese text never gets uppercase or negative tracking. Body line height is 1.75 or more.
- English display words, the hero's "AI / Web Engineer" included, stay as graphics on the Chinese page, marked `aria-hidden` and `lang="en"`. A Chinese heading next to or under each one is the real heading. In the hero, screen readers get a visually hidden heading, and the introduction shows the role.
- At the same size, Chinese characters stand about a third taller than Latin capitals. Where they sit side by side, as in the header's language switch, size them to the same height: EN is 16px and 中文 12px, both 11px tall, and 中文 is raised 1px so they share a center line. Keep Chinese at 12px or more.
- Use 罗卓君 in the Chinese header and introduction. Keep the footer name in English in both locales.
- Body text uses the visitor's system font, so nothing downloads. The section headings use a self-hosted Noto Sans SC 900 subset in `app/fonts/noto-sans-sc-headings.woff2`. When regenerating the subset, include the combined `heading` strings in `messages/zh.json` with their Latin letters and punctuation, plus 教育经历 for the T18 Education section. The review prototype shares this file.

## Accessibility

- Every text pair meets WCAG AA. Dark signal (`#4352FF`) is used only for large text and fills with white text (5.4:1).
- Focus is visible: a 2px signal outline, and white on the dark sections.
- ASCII art, display graphics on the Chinese page, and decorative glyphs are hidden from screen readers. The photo has alt text, and screen readers reach it only while it shows.
- Career and education rows use native disclosures. Timeline controls expose their expanded state. The theme switch’s label names the next theme.
- Links that open a new tab say so in visually hidden text.

## Placeholders for T10

Replace these with real content, in the files in `content/`:

- The intro, statement, and chips
- Projects two and three, and the image wells, which become screenshots
- Skill areas and their tools
- Roles, dates, companies, results, and education
- Email address and WeChat ID
- George's start date, so the AI twin can answer the "Start date" (何时到岗) chip

## Notes for building it

- The prototype loads Google Fonts, and loads Figma's capture script only when the URL has a `#figmacapture` hash. Neither ships in production.
- URL options: `?static` draws one still frame of the koi, `?face` starts on the photo, `?theme=light` or `?theme=dark` forces a theme, and `?grid` shows the grid lines. In the console, `KOI.step(seconds)` moves the koi on by hand.
- The hero HTML includes a 100 × 60 still pair in a `pre`. CSS hides it when the canvas paints its first frame. The module built by `scripts/koi.ts` can start before React. The production worker uses the same cached module to run `lib/koi/engine.ts`. React attaches the controls without restarting the animation. Reduced motion and browsers without workers use the same engine on the main thread. In development, `KOI.step(seconds)` advances the simulation.
- `scripts/marks.ts` generates one lazy-loaded WebP sheet for the organization logos, a Skills SVG sheet and a 240-column project sheet per theme. `lib/ascii/scenes.ts` renders the fixed art and `lib/pixel/image.ts` turns project screenshots into pixel art. The portrait and project images use content-hashed sources with `next/image`.
- Restart the development server after changing the koi runtime, source artwork, image paths, featured project order or tool order. Development startup and production builds regenerate the assets.
- A small script in each page's head applies a saved theme before first paint, so the page doesn't flash. Production needs the same.
- Pixel icons bake their color in when drawn, because a captured SVG doesn't inherit `currentColor`, so `site.js` redraws them when the theme changes. Production can use `currentColor`.
- Rebuild the components in T5 and T8 rather than copying the prototype's CSS wholesale. Keep the tokens and the grid measurements in this file.
- Regenerate the fixed art with `node design/scripts/render-ascii.mjs > design/ascii.js`.
