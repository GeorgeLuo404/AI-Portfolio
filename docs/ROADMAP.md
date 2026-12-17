# Roadmap

Each task gets its own branch, merge commit, and checkpoint tag, so any step can be undone on its own. See [AGENTS.md](../AGENTS.md) for the workflow.

## Status

Tasks are listed in the planned order. T2b keeps its number from an earlier plan and runs after T4. T3 and T4 don't depend on each other, so either can go first.

| # | Task | Status | Branch | Checkpoint |
| --- | --- | --- | --- | --- |
| T0 | Baseline and project docs | Merged | `chore/t0-baseline-docs` | `checkpoint/t0` |
| T1 | Upgrade dependencies, remove Clerk and `/dashboard` | Merged | `chore/t1-upgrade-deps` | `checkpoint/t1` |
| T2a | Lint and CI | Merged | `chore/t2-lint-ci` | `checkpoint/t2a` |
| T3 | Design in Figma | Merged | `docs/t3-design` | `checkpoint/t3` |
| T4 | Remove upstream code and Sanity | Merged | `chore/t4-remove-upstream` | `checkpoint/t4` |
| T2b | Vercel deploy and mainland test | Merged | `chore/t2b-vercel-deploy`, `docs/t2b-results`, `docs/t2b-done` | `checkpoint/t2b` |
| T5 | Foundations | Merged | `feat/t5-foundations` | `checkpoint/t5` |
| T6 | Content files | Merged | `feat/t6-content-files` | `checkpoint/t6` |
| T7 | ASCII art | Merged | `feat/t7-ascii-art` | `checkpoint/t7` |
| T8 | Sections | Merged | `feat/t8-sections` | `checkpoint/t8` |
| T9 | DeepSeek chat | Merged | `feat/t9-chat` | `checkpoint/t9` |
| T9b | Phone fixes and performance | Merged | `fix/t9b-phone-fixes` | `checkpoint/t9b` |
| T10 | Real content | Merged | `feat/t10-real-content` | `checkpoint/t10` |
| T10b | GitHub link and chat links | Merged | `feat/t10b-github-links` | `checkpoint/t10b` |
| T10c | Floating chat shortcut | Merged | `feat/t10c-chat-shortcut` | `checkpoint/t10c` |
| T1b | Next.js security patch | Merged | `fix/t1b-next-security` | `checkpoint/t1b` |
| T11 | Chinese translation | Merged | `fix/t11-chinese-name`, `feat/t11-chinese-translation` | `checkpoint/t11` |
| T12 | Audit the current source | Complete | `chore/t12-history-audit` | `checkpoint/t12` |
| T13 | Production launch | Complete | `chore/t13-production-launch` | `checkpoint/t13` |
| T14 | Patch cross-spawn | Complete | `fix/t14-cross-spawn` | `checkpoint/t14` |
| T15 | Chat reliability | Complete | `fix/t15-chat-reliability` | `checkpoint/t15` |
| T16 | Editor diagnostics, Markdown linting and locale resolution | Complete | `fix/t16-editor-diagnostics` | `checkpoint/t16` |
| T17 | Align local, CI and Vercel on Node.js 26 | Complete | `chore/t17-node-26` | `checkpoint/t17` |
| T18 | Portfolio design refactor | Complete | `docs/t18-design-refactor` | `checkpoint/t18` |
| T19 | Portfolio performance | Implemented, local mobile score below target | `perf/t19-portfolio-performance` | `checkpoint/t19` |
| T20 | Navigation performance and loading feedback | Complete | `perf/t20-navigation` | `checkpoint/t20` |
| T21 | Mainland mobile performance and image delivery | Complete | `perf/t21-mainland-mobile` | `checkpoint/t21` |
| T22 | Cold loads and koi rendering | Complete | `perf/t22-cold-start` | `checkpoint/t22` |
| T23 | Frontend delivery and runtime optimization | Protected preview, mainland verification pending | `perf/t23-frontend-delivery` | — |

Optional work after launch is listed under [Later](#later).

The `checkpoint/baseline` tag marks the project as it was before this work started (commit `9a10424`).

## Tasks

### T0: Baseline and project docs

- Tag the baseline, and add `AGENTS.md`, `CLAUDE.md`, this roadmap, and `.env.example`.
- **Done when:** the docs are merged and the dev server runs normally.

### T1: Upgrade dependencies, remove Clerk and `/dashboard`

- Delete `app/dashboard/` and `components/ui/breadcrumb.tsx`. On Next 16.4, a page outside a root layout is a hard build error.
- Upgrade to Next 16.4, React 19.3, Sanity 6, next-sanity 13, and `@sanity/client` 8.
- Keep `@sanity/icons` on 3.x, because `sanity/structure.ts` uses icons that newer majors no longer export under those names.
- Update the `SanityImageSource` import and the deprecated default export in `sanity/lib/image.ts`.
- Remove Clerk from `app/(portfolio)/layout.tsx`, `components/ProfileImage.tsx`, `package.json`, and `.env.example`, and delete `proxy.ts`.
- Move `shadcn` to dev dependencies, because `app/globals.css` only needs it at build time.
- Add `packageManager` and `engines`, and allow the pnpm build scripts we need.
- Try forcing patched versions for the remaining advisories, and keep only those that don't break the build.
- Decide how to handle the block that Next 16.4 adds to `AGENTS.md` when `next dev` runs.
- Update `radix-ui`, because Slot 1.2.3 causes a sidebar hydration error on React 19.3.
- Add `--force` to `schema extract` in the `typegen` script, as Sanity 6 requires.
- **Done when:** the build and type check pass, the audit shows 0 critical advisories, and logging in and editing in Studio works in a real browser.

`pnpm.overrides` in `package.json` patches `js-yaml`, `smol-toml`, and `undici` where the Sanity CLI pins vulnerable versions. T4 removes them along with Sanity. `minimatch` stays unpatched because its fix needs a major jump, and it is only reached through the CLI.

### T2a: Lint and CI

- Fix the Biome errors, exclude the generated `sanity.types.ts` and `schema.json` from Biome, and add CI for lint, type check, and build.
- **Done when:** lint passes with no errors, and CI passes on GitHub.

### T3: Design in Figma

- Follow the Dribbble shot "Hegia – Personal Website for Developer" by Faza Dzikrulloh as closely as possible, as George asked on 2026-11-05: its composition, a grid whose lines run along the headline's letters, giant grotesk headings, electric blue on white and black, tag chips, a dark accordion, and a page that turns dark toward the end.
- Make the artwork, wording, and logo marks our own, such as the hero's two koi drawn in characters, and rewrite the shot's agency pitch for job hunting. Credit the designer in the footer.
- Sections, in order: a hero with the title, skill tags, intro, the koi art with a photo reveal, and the "Ask my AI twin" window; selected work; a skills word stack; an experience accordion on dark; a call to action with email and WeChat ID; and a footer with the name in giant type and the language switch.
- Chinese: keep the giant English words as graphics in both languages, the hero title included, with a bold Chinese heading as the real heading. Use George's Chinese name, 罗卓君. Use system fonts for Chinese body text, and a heavy Chinese display font such as Source Han Sans Heavy (OFL), trimmed to the characters used.
- Light and dark themes: follow the system setting, with a switch in the header.
- Build the design as a static HTML page under `design/` at 1440, 768, and 390 px wide, check it in a browser, then capture each width into a new Figma file in George's team. On Figma's Starter plan, MCP read calls are capped at about 20 a month, but creating files and capturing pages aren't counted. Starter files are reported to allow 3 pages: use them for foundations, the English pages, and the Chinese versions.
- Use placeholder text for George's title and projects until T10.
- Record the decisions, design tokens, and the Figma link in `docs/DESIGN.md`.
- **Result so far:** the prototype in `design/`, the [Figma file](https://www.figma.com/design/yOam3gCoyO0uew2262qVq9), and `docs/DESIGN.md`. Decided: the headline "AI / Web Engineer" on both pages, with "AI / 前端开发工程师" as the Chinese heading. On 2026-11-05 George replaced the tree with two koi in a yin-yang, for his sign, Pisces, and a button that swaps them for his photo. On 2026-11-06 the Figma file was captured again from this version: Foundations at 1440, English at 1440 (light and dark), 768, and 390, and Chinese at 1440 and 390.
- **Done when:** George approves the Figma file and `docs/DESIGN.md`.

### T4: Remove upstream code and Sanity

- Delete Studio (`app/(sanity)/`), `sanity/`, `sanity.config.ts`, `sanity.cli.ts`, `sanity.types.ts`, and `schema.json`.
- Delete the upstream-derived UI: `components/PortfolioContent.tsx`, `components/sections/HeroSection.tsx`, `components/ProfileImage.tsx`, `components/app-sidebar.tsx`, and the Aceternity components (`background-ripple-effect`, `layout-text-flip`), whose license bars redistributing their source. Also delete the shadcn components, hooks, and styles that nothing uses anymore.
- Remove the Sanity packages and `styled-components`, the `typegen` script, the `@sanity/icons` pin, the `pnpm.overrides` added for the Sanity CLI, the Sanity image host in `next.config.ts`, the Sanity variables in `.env.example` and CI, and the generated-file exclusions in `biome.json`.
- Replace the page with a minimal placeholder of our own, which T2b deploys.
- Update `AGENTS.md` for the new layout and commands.
- **Done when:** the build, type check, and lint pass, no Sanity package or upstream-derived file remains, and the audit is re-measured.

### T2b: Vercel deploy and mainland test

- George bought `georgeluo.dev` through Vercel on 2026-11-06, after `georgeluo.com` turned out to be taken. Unlike a `.com`, a `.dev` can't be used for an ICP filing: it isn't on the ministry's list of approved suffixes, as Alibaba Cloud publishes it. So a move into the mainland would need another domain.
- Connect the repo to Vercel, run functions in `hkg1` (Hong Kong) with `vercel.json`, and deploy the site on the custom domain.
- Test it on China Telecom, Unicom, and Mobile networks without a VPN, on several different days. The method, a message for the tester, and a results log are in [MAINLAND-TEST.md](MAINLAND-TEST.md).
- Finish T9's two deployed checks: chat replies stream on those networks (with `DEEPSEEK_API_KEY` and `CHAT_ENABLED=true` set in Vercel), and a firewall rate limit on `/api/*` works.
- **Result:** passed on 2026-11-07, and the site stays on Vercel. It's deployed on `georgeluo.dev` with functions in Hong Kong, the rate limit works, and the chat is on. On mainland networks, a tester in Guangdong opened the page in about 3 seconds on China Mobile data and about 1 on broadband, and the chat answered within a second, at night and in the morning. itdog reached the site from 316 of 324 probes on all three carriers, averaging 0.73 seconds for the page. Gaps, carried to T13: no evening test yet, and the chat untried on Telecom and Unicom. Details in [MAINLAND-TEST.md](MAINLAND-TEST.md).
- **Done when:** the result is recorded here. If it fails, try a no-ICP option first, such as a static copy of the site on a host with better routing into China, which Vercel itself suggests. Hosting in the mainland isn't planned. The test can run at any point after T4, because the app stays free of Vercel-specific code.

### T5: Foundations

- Add `next-intl` with `/en` and `/zh` routes under `[locale]`, and a language switch. `/zh` falls back to English until T11.
- Self-host the T3 fonts with `next/font/local`, and set `lang` per locale (`zh-CN` for Chinese).
- Turn the T3 colors, type scale, spacing, and grid into Tailwind theme tokens.
- Build the header and footer.
- **Done when:** both routes render the header and footer at desktop, tablet, and phone widths.

### T6: Content files

- Define typed TypeScript content files with English and Chinese side by side. English is required. Chinese is optional until T11, then required.
- Write placeholder content of our own, so pages render before T10.
- Add one loader that both the sections and the chat use.
- **Done when:** a missing English field fails the type check, and `/zh` falls back to English.
- Built as `content/`: one file per topic, the shapes in `content/types.ts`, and `getContent(locale)` in `content/index.ts`. `content/types.check.ts` holds type tests, so `tsc` fails if English stops being required. Facts about George moved there from the translation files: the chips, the Chinese name, and the contact details.

### T7: ASCII art

- Generate the fixed ASCII art when the site builds, from `design/scripts/render-ascii.mjs`, and add our own converter for images, such as project screenshots.
- Port the hero's koi and photo reveal from `design/koi.js` to a client component. Keep the load animation optional, pause the koi off screen, and hold them still with reduced motion.
- Mark the art as decorative for screen readers, and give the photo alt text.
- **Done when:** the koi, the ripples, and a converted placeholder image render at all three widths without layout shift.
- Built as `lib/ascii/` (the fixed art and a converter using sharp, both run while the site builds), `lib/koi/engine.ts`, and `components/koi-figure.tsx`. The placeholder page stacks the art until T8 moves it into the sections, and the footer has its still koi. The placeholder image in `public/projects/` is our own sketch of a chat window. A converted image keeps its background blank and takes the ink color, like the other fixed art. The load animation is on by default, with an `intro` prop to turn it off, and off with reduced motion.

### T8: Sections

- Build each section from the Figma file at desktop, tablet, and phone widths, with text from translation and content files, and images through `next/image`.
- No services section, because the site doesn't advertise paid work.
- **Done when:** each section matches the Figma file at all three widths, and the browser makes no third-party requests.
- Built in `components/sections/`, with each element's position measured against the T3 prototype, which the Figma file was captured from. The AI twin's window and its buttons are a picture until T9 wires them up, and the contact panel's AI twin button goes to that window until then. Project links, project two and three, and the screenshots stay placeholders until T10.

### T9: DeepSeek chat

- Add an `/api/chat` route using the AI SDK and `deepseek-flash`, with the model ID in an environment variable.
- Put all public content in the system prompt, which DeepSeek caches cheaply. Don't use RAG: the content fits easily in the 1M-token context, retrieval can miss facts, and DeepSeek has no embeddings API.
- Write the prompts from our own requirements: answer only about George, politely decline other topics, and say so when the content doesn't cover a question.
- Keep a test set of on-topic, off-topic, and jailbreak questions, and run it before turning the chat on.
- Add the chat UI from T3 (the hero box and a chat panel), a rate limit on `/api/*`, and an on/off switch that defaults to off.
- Keep the `/api/chat` request and response format stable, so a different backend could replace it later.
- **Done when:** replies stream from a mainland network, the test set passes, and the rate limit works.
- Built as `app/api/chat/route.ts`, `lib/chat/`, `components/chat/`, and `scripts/chat/`, documented in `docs/CHAT.md`. AI SDK 7 and `@ai-sdk/deepseek` 3, with DeepSeek's thinking mode off. The twin speaks as George in the first person but never commits to anything for him, a declined reply is marked in the response so the page shows it in grey, and the conversation lasts for the browser tab. While the chat is off, the twin window says so and offers email. The test set passes. Two parts wait for a deployment: the mainland streaming test (T2b) and the firewall rate limit (T2b, T13).

### T9b: Phone fixes and performance

- From the first mainland test and George's iPhone: the chat pop-up broke on phones, the koi ring looked squashed, the ring hung on after "Show my face", and Lighthouse on a mainland mobile network put about 14 seconds of script time on the koi.
- Move the chat to its own page, and keep every field at 16px on iOS, so Safari doesn't zoom into it.
- On the chat page, pin the title bar under the header and the question box to the bottom, keep the frame's side lines along both, and line up the close button with the header's cells. The question box grows to several lines: Enter sends, Shift+Enter starts a new line, an input method's Enter picks characters, and on touch screens Return starts a new line.
- Give every enabled button the pointer cursor, which Tailwind's reset removes.
- Put the question box above a row with the suggestions and Send, show "Thinking" with hopping signal squares until the first words arrive, and follow a streaming reply only while the visitor is at the bottom.
- Send points up, and on phones it's a square with the arrow alone, so the suggestions fit beside it. Suggestions use the chip look: signal text on the panel color with a rule border.
- Take the decline marker out wherever it appears: a reply to several questions can decline one partway through, which showed `[declined]` to the visitor.
- Draw the koi with fewer, larger characters on phones, measure the drawn characters and stretch them onto the grid, and change the art's text in place each frame.
- Drop the photo in characters: the ring fades with the fish, and the photo fades in.
- Serve the photo as AVIF where browsers take it, at the size the box needs, and load it sooner.
- **Done when:** the chat page and the hero work on George's iPhone, and the build, type check, and lint pass.

### T10: Real content

- George shared a consolidated profile of his experience outside the repo on 2026-11-09, as a source for the site rather than a résumé. Move only public facts into the content files, in English first, with no phone number or home address, because the repo is public.
- Keep only what the profile supports. Leave out the older résumés' unmeasured numbers, such as page-speed percentages and launch traffic, and the skills it gives no example for.
- Mark each project's part honestly: solo, client, team size and George's share, coursework, or learning.
- Put every project worth showing in `content/`, not just three: Starlink, this site, PigStar, CodeArmour, Squad404, Visionary Unicorns, Agents-Demo, and AI-Gen-Image (archived). Three are featured on the home page, and T10b lists the rest. Coursework repositories whose scope isn't confirmed stay out.
- Add the fields this needs: featured or not, George's part, and dates. Add facts that only the AI twin reads, such as languages, location, and coursework details.
- Keep employer work in Experience, not on the projects list, because its code is private and was built in teams.
- Rewrite the profile's wording so it claims only what the work shows. Keep the "AI / Web Engineer" headline, because the grid is measured from it. If a skills display word changes, solve its size again (see `docs/DESIGN.md`).
- Replace the placeholder images with screenshots of the featured projects.
- Leave the résumé chip until George's PDFs exist (see Later).
- Run `pnpm chat:test`, and add cases for the new facts.
- **Done when:** no placeholder content remains, apart from the résumé link, and the test set passes.
- Built on 2026-11-09. Projects gained a start and end month, `featured`, `group`, `part`, and twin-only `notes`; the profile gained `location` and `languages`; education gained `details`; and `content/notes.ts` holds facts only the twin reads. `getContent` throws unless exactly three projects are featured. Selected work shows each project's part, Experience shows years and the twin gets months. The skills words became "AI apps" and "Motion & UI", solved again at `0.5268 f`. The screenshots are captures of the Starlink site and this site, and the final interface figure from CodeArmour's report. The Chinese text for the new content waits for T11, so `/zh` shows it in English until then.
- Revised on 2026-11-10 after George's review. The employers read "Seasun Games" and "Starose AI", the intro is shorter, and the twin declines questions about the 2025 break as off topic. The project screens show pixel art instead of characters, fill the well, and show the real screenshot on hover or tap. Only desktop screenshots are shown, captured at 2× so the hover stays sharp. The Starlink capture is the site's still frame with the production cell assembled.
- Revised again on 2026-11-10, after George compared Selected work with the concept. The heading is Archivo 500, re-solved at `0.7425 f`, and the project rows follow the concept's type scale: a 30px year and title, an 18px lead in ink, and large buttons placed below the chips. Screens have no frame or bar, the light well is the concept's `#D7D7D7`, and the muted chips are a little larger. As in the concept, the wells stay inside the frame's hairlines, with 40px around the screenshot, and no rules run between the rows. Links to other sites open in a new tab. The prototype and the Figma frames were updated to match, and so were the prototype's skills words, which still had the T3 wording.

### T10b: GitHub link and chat links

- Replaced the planned projects page on 2026-11-10, and then the "More projects" list that replaced it (see Decisions).
- Under Selected work's last row, add a button to George's GitHub for the other projects. The site shows only the three featured projects; the AI twin knows them all.
- Make links in the twin's replies clickable and styled: the home page's sections, and the URLs George published. Any other URL stays plain text.
- Have the twin link sections and projects in Markdown, and tell it which projects the site shows.
- Remove the projects' unused `group` field.
- Update the prototype and `docs/DESIGN.md`. Check at 375, 768, and 1440 in both themes.
- **Done when:** the button and the chat links work in both languages, and the build, type check, lint, and `pnpm chat:test` pass.
- Built on 2026-11-10. The link cases in the test set pass, and a planted reply showed that only George's links become links. Writing the tests also showed the twin's profile listed the projects newest first, not featured first, so it named the wrong three as featured; the featured three now come first. The Figma frames wait for the MCP limit (see Open items).
- Verified on 2026-11-11. The GitHub button fits at 375, 768, and 1440 px in both languages and themes. The browser rendered a Chinese link back to Selected work and an English link to the CodeArmour source. Chat checks resolved URLs against the allowlist. All 56 chat cases passed. The site serves a pixel G as its favicon and Apple touch icon.

### T10c: Floating chat shortcut

- Add a bottom-right pixel chat icon on the home page that opens the chat page in the current language. Show it only when chat is on.
- **Done when:** the shortcut works in both languages and keeps the footer links clear at phone and desktop widths.
- Merged into `main` on 2026-11-16 in [PR #2](https://github.com/GeorgeLuo404/AI-Portfolio/pull/2).

### T1b: Next.js security patch

- Added on 2026-11-17 after `pnpm dev` flagged Next.js 16.4.4 as vulnerable. Upgrade to 16.4.6, which includes the [16.4.5 security fixes](https://github.com/vercel/next.js/releases/tag/v16.4.5) and [16.4.6 bug fixes](https://github.com/vercel/next.js/releases/tag/v16.4.6).
- Keep the change to Next.js and its matching dependencies in the lockfile.
- **Done when:** build, type check, lint, production dependency audit, and browser checks pass, and the patch is reviewed and deployed.
- Local validation: build, `pnpm exec tsc --noEmit`, and lint passed; `pnpm audit --prod` reported no known vulnerabilities. The restarted dev server reports 16.4.6 without the security warning. `/zh` and `/en` render, language navigation works, and `/en/chat` renders a reply with a Skills link and no browser warnings or errors. A Chinese API smoke test returned HTTP 200 and completed its event stream with 52 text deltas across 59 chunks.
- Merged into `main` on 2026-11-18 in [PR #4](https://github.com/GeorgeLuo404/AI-Portfolio/pull/4). After deployment, both language home pages and the English chat page returned HTTP 200, and a production chat reply streamed to completion.

### T11: Chinese translation

- The Chinese header uses only 罗卓君, including in the design prototype.
- Translate the UI and content. Claude drafts the Chinese, and George reviews the diff.
- Make the Chinese fields required, and trim the Chinese display font to the characters used.
- Have the chat answer in the visitor's language.
- **Done when:** `/zh` shows no leftover English, apart from names, technical terms, and the English display words kept as graphics.
- Chinese copy drafted on 2026-11-19 for local review. Both locales now require complete content and messages. The four Chinese section headings use a self-hosted 900-weight Noto Sans SC subset. The twin reads the public profile for the current locale and answers in the visitor’s language. Build, type check, lint, and all 56 chat cases passed. Both home pages and the language switch were verified in the browser.
- On 2026-12-08 George chose “AI 应用开发工程师（全栈）” for the Chinese headline, first-person introductions and verb-led experience bullets, and WeChat for domestic enquiries and email for overseas enquiries. He confirmed the public Chinese company name and job titles, the engineering degree, and CodeArmour’s university–industry collaboration. The revised copy and heading font are in local review. The production build, type check, and lint passed. At 375, 768, and 1440 px the Chinese headings, highlighted role, and project title fit. Two live chat runs passed 55 of 56 cases. In both, the twin correctly said the Meizu profile has no measured page-load improvement, but marked that on-topic answer as a decline. Focused Chinese checks passed for recent work, AI identity, the registered company name, and contact preferences.
- Clarified how the twin answers on-topic questions about a missing measurement. All 56 live chat cases passed after the change. The Meizu question also returned a normal answer in two additional English checks and one Chinese check.
- [PR #6](https://github.com/GeorgeLuo404/AI-Portfolio/pull/6) merged on 2026-12-08 at `1924104`. Vercel reported success. Both production home pages and both chat pages returned HTTP 200. The Chinese homepage showed the reviewed headline and updated LinkedIn URL.

### T12: Audit the current source

- Audited on 2026-12-08 at `977251e`, against the 48 commits reachable in the upstream clone (default branch tip `9333cbd`). None of the 107 tracked files matched an upstream Git blob exactly. Across source and text files scanned, the only matches of 32 consecutive tokens were in `biome.json`, `package.json`, and `tsconfig.json`, covering tooling configuration and dependencies. The token scan ignored whitespace and excluded lockfiles, generated Sanity data and types, and files over 1 MB. It cannot detect every rewrite or visually similar asset.
- The baseline commit `9a10424` is still an ancestor of public `main`. At that baseline 29 files matched upstream blobs exactly, including the profile and project schemas. The old hero and profile components also shared substantial text with upstream.
- George chose to retain the repository and its existing commit history. The README describes the current portfolio.

### T13: Production launch

- Started on 2026-12-08. The README now describes the live site and local setup. Both production locales and chat streams passed the initial checks, and the API returned 429 under repeated requests. See the [T13 launch checks](MAINLAND-TEST.md#t13-launch-checks).
- The mainland launch test passed on 2026-12-09. At 13:14 and 22:11 China time, a Guangdong tester used all three carriers with VPN and proxy off. In the evening the headline appeared in 1–2 s, the photo opened and chat began streaming in about 1 s. Fonts looked correct on both locales during the daytime check. See the [carrier observations](MAINLAND-TEST.md#t13-carrier-observations). George confirmed that production chat stays enabled.
- Set the production environment variables and the firewall rule, and rewrite `README.md`.
- For launch, check all three carriers during the day and repeat the page, photo and streaming chat checks on one connection during a mainland evening. Both sessions can be on the same date.
- **Done when:** the production site passes the mainland test, and the T9 switch has a settled state.

### T14: Patch cross-spawn

- Updated the transitive dependency from 7.0.6 to 7.1.2 within the AI SDK's existing version range. The production and full dependency audits both reported zero known vulnerabilities.

### T15: Chat reliability

- Bound the request body and model-call duration, keep older turns visible while sending the latest 12, and recover from malformed saved conversations. CI checks these behaviors offline. The live suite also checks that every reply contains text and finishes.

### T16: Editor diagnostics

The locale comes from the Next.js root parameter. The workspace keeps Tailwind’s exact design measurements and shares Markdown rules between VS Code and CI. The Markdown linter’s math parser uses a scoped KaTeX override because its declared range excludes the patched release.

### T17: Align project runtimes

nvm and GitHub Actions read the Node.js major from `.nvmrc`. Vercel reads the matching `26.x` range from `package.json`. Update both together when upgrading to a new major.

### T18: Portfolio design refactor

Review the [revised prototype](../design/refactor/index.html) in English or Chinese and in both themes. Start a local preview with `python3 -m http.server 4321 --bind 127.0.0.1 --directory design` and open [the review](http://127.0.0.1:4321/refactor/index.html#skills). Add `?grid` before the section anchor to highlight the original grid lines.

- Match production typography in both languages. Measure the hero intro at 32em on the paragraph itself, with 19px type on desktop and 16px below 1024px. Use regular weight on the blue highlight. The shared Noto Sans SC 900 heading subset includes 教 and 育 for Education.
- Keep the system theme as the default. Center the bilingual Skills heading and pixel art over 35 tools, with a solid blue Coding Agents block.
- Preserve the four alternating Selected Work rows. Each has a Details page. Screenshots open the site directly, with a phone destination for Meizu Watch. CodeArmour links to its repository. The centered More projects button opens George’s GitHub repositories.
- Give the career and education lists separate timelines that stick on desktop. Keep Education out of navigation. Include the Cracow exchange courses. The résumé awaits both PDFs.
- Keep the job title together on the second contact line. WeChat opens a dialog with a QR code and a copyable ID. Use the approved popup with the locally generated code from George’s supplied image.
- Use one bold weight for the English wordmark. Keep the large English footer name in both languages.
- On phones, align the B in “AI / WEB” to L3 and keep “ENGINEER” on the second line. Highlight the role in blue and place the career and education introductions below the display titles.
- Keep the approved Split detail page with its jellyfish, project notes and swipeable gallery. Use 8:5 previews for all projects and show the uncropped originals when enlarged. Both Starlink images measure 1200 × 750. The admin capture excludes the account footer.
- Keep the photo toggle on the left and the figure caption on the right in a single row. Hide the character count on narrow screens.
- Keep [Flight](http://127.0.0.1:4321/refactor/index.html#write) after Contact. The paper plane sits alongside the selected email form. The static review validates locally without sending mail.
- Keep [Split](http://127.0.0.1:4321/refactor/index.html?page=chat&prompt=ai) with the original koi beside the chat and a dedicated close control on phones. While a sample reply is pending, the koi accelerate and an elapsed timer runs below the response. The mock delay is for review only. For the live twin, measure until the first reply text arrives. The koi panel meets the header at L3 and shares the hero’s fish mask, dot grid and expanding ripples. On mobile the language switch spans two squares, with one square each for theme and close. Messages use side alignment and animated thinking squares. Show only the thinking duration below each reply.
- Match the production hero window with Online status, an editable prompt, three one-click suggestions and a pixel chat icon on the blue panel. The full chat shares the hero’s suggested questions, default prompt, blinking caret and gently fading Online square. Match the chat bar to the navbar height, with AI Twin on the left and Online on the right. Hide the sample question while the chat field has focus. Respect reduced motion. Preview questions stay in memory.
- The localized Next.js form posts to `/api/contact`. Set `RESEND_API_KEY` and `CONTACT_FROM_EMAIL` on the server at build and runtime after [verifying a sending domain](https://resend.com/docs/dashboard/domains/introduction). With neither configured, the site keeps its email link. The recipient comes from the public contact file, and replies go to the visitor. The app stores no submissions. Resend processes the message for delivery.
- Test with `node --test scripts/contact.test.mjs`. The sending subdomain `mail.georgeluo.dev` is verified. Resend reported delivery of the single approved test submitted through the local form.
- On 2026-12-13, verified the Vercel project `staroai/ai-portfolio` and configured `RESEND_API_KEY` as a Secret and `CONTACT_FROM_EMAIL` as Config for Production only. The verified sender is `contact@mail.georgeluo.dev`.
- The live firewall rule covers all paths starting with `/api/`. Chat and contact share a budget of 20 requests per IP per minute. The form also limits validated send attempts to five per minute per running server instance.
- The localized pages, project galleries, timelines, contact form and live chat are implemented locally. Check `/en` and `/zh`, `/en/work/starlink`, and `/zh/chat` with `pnpm dev`. The static prototype remains a separate visual reference.
- Local verification covers the production build, types, lint, chat and contact tests, browser interactions, both themes, reduced motion and automated accessibility checks. For each release, match the production deployment to the merge commit and check both locales. A same-origin JSON POST of `{}` to `/api/contact` should return 400 without sending an email.

### T19: Portfolio performance

- Use the T18 production build at `67841a4` as the baseline. Use the same Chrome version and the same network, viewport and CPU settings on each side of the comparison.
- Ship a static pair of koi in the hero HTML. Keep the original ASCII grid, 26-second orbit, reveal, photo controls, chat acceleration, reduced motion and offscreen pause.
- Generate versioned, local organization logos and a single Skills image sheet. Verify the marks on repeat navigation and after jumping directly to Experience or Education.
- Move the simulation to a worker in production and draw the character rows on canvas. Keep a synchronous fallback and compare the main thread over the same three seconds of steady motion.
- Load full screenshots on desktop hover or focus and show them automatically on touchscreens. Load the portrait on demand. Keep speculative requests out of the initial view.
- Check explicit icon dimensions, form identifiers and the fallback font. Verify both themes and languages, keyboard and touch input, and the first frame without JavaScript.
- Keep deployment separate. Repeat the regional checks against the release after approval, including the mainland route and production cache headers.

Local production builds, T18 → T19. Each row shows the median of three cold visits per build in Chrome 158 on `/en` with 2× pixel density, 100 ms latency and 3 Mbps download speed.

| Viewport and CPU slowdown | Largest contentful paint | Main-thread task time during 3 seconds of swimming | Koi text updates in 3 seconds |
| --- | --- | --- | --- |
| PC 1470 × 834, 1× | 1136 → 508 ms | 673 → 332 ms | 60 → 0 |
| Tablet 768 × 1024, 2× | 1204 → 508 ms | 468 → 190 ms | 60 → 0 |
| Mobile 390 × 844, 4× | 1328 → 604 ms | 933 → 374 ms | 60 → 0 |

The canvas drew a median of 60 frames in each three-second sample. Main-thread time excludes the worker. Lighthouse 13.5 scored 100 on desktop and 92 in all three default simulated mobile runs (3.31 s median LCP), below the goal of 95. A separate mobile run with DevTools throttling scored 99 (1.61 s LCP). Repeat the default audit against the deployment before closing the mobile performance goal.

### T20: Navigation performance and loading feedback

- Production Chrome kept the same document on language changes, Ask and project links. T19 deferred route requests until the click. On desktop, opening chat also fetched about 110 KB of JavaScript after the click.
- Let Next.js prefetch visible project links. Use native fragments on the home page. After the page loads, prepare the alternate locale without writing its cookie and prepare chat as the form approaches the viewport. Skip these background tasks on Save-Data, 2G and pending navigation.
- Indicate waits longer than 120 ms with Ink & Paper in the header. Two inline SVG koi turn clockwise every 2.8 seconds. Use a static pair for reduced motion. Keep the original ASCII artwork in the hero and chat.

Local production builds, T19 → T20, in milliseconds from click to the first sampled frame with a visible destination. One run per action and viewport in Chrome with fresh storage, cleared cache and cookies, 2× pixel density, 150 ms latency and 1.6 Mbps download. Bring each control into view and allow 2.2 seconds before clicking. Intercept the chat API to measure navigation independently of model latency.

| Viewport and CPU slowdown | EN → 中文 | Hero Ask | Starlink Details | Work section |
| --- | --- | --- | --- | --- |
| PC 1470 × 834, 1× | 794 → 102 | 1313 → 126 | 796 → 101 | 220 → 63 |
| Tablet 768 × 1024, 2× | 813 → 110 | 1297 → 135 | 789 → 63 | 198 → 15 |
| Mobile 390 × 844, 4× | 809 → 268 | 1310 → 141 | 808 → 81 | 213 → 29 |

Clicking immediately after hydration left little time to prefetch. EN → 中文 took 823–829 ms and Hero Ask took 1296–1327 ms. Holding the mobile locale response for ten seconds verified feedback and recovery. Repeat these journeys against production after deployment.

### T21: Mainland mobile performance and image delivery

- Keep Functions in Hong Kong. T20's deployment and both live API routes confirmed `hkg1`. The build machine and overridden project default were in `iad1`. Localized pages are static.
- Run the locale proxy only for unprefixed entry points. Include alternate language links in static page metadata. The language switch remembers an explicit choice.
- Deliver styles in the document to avoid the blocking CSS request in the mainland trace. Recheck Next's experimental `inlineCss` after upgrades. It duplicates styles in route data and trades separate stylesheet caching for earlier first paint.
- Move pixel previews out of HTML and route data into versioned theme sheets. Reserve the 8:5 wells and use responsive images in the gallery lightbox.
- Retain the original koi poster and animation. The tester's mobile navigation trace identified the poster as the largest element. Its render followed a blocking stylesheet at 11.47 seconds. The separate Lighthouse simulation estimated 8.3 seconds for largest contentful paint (LCP).

Median LCP in milliseconds from three cold browser sessions per cell. Use 2× pixel density, 150 ms simulated latency and 1.6 Mbps download. Local production builds both had chat enabled. Hong Kong used Chromium in a temporary `hkg1` sandbox with the same mobile profile and fresh browser storage. The protected preview uses the project's default of disabled chat and production has chat enabled, so the regional comparison includes that difference.

| Test | T20 | T21 |
| --- | ---: | ---: |
| Local English, 1470 × 834, 1× CPU | 812 | 400 |
| Local English, 768 × 1024, 2× CPU slowdown | 812 | 408 |
| Local English, 390 × 844, 4× CPU slowdown | 864 | 468 |
| Hong Kong Chinese, 390 × 844, 4× CPU slowdown | 1172 | 720 |
| Hong Kong English, 390 × 844, 4× CPU slowdown | 1084 | 628 |

- Separately, local Lighthouse 13.5 default mobile simulation on `/en` improved from 93 to 94 and median LCP from 3.30 to 3.15 seconds. Still below the score target of 95. At 1.6 seconds after load, tablet and desktop transferred about 14 KB more including prefetched routes.
- Chrome found five lazy images missing dimension attributes per home page before the change. The eight warnings in the screenshot did not reproduce exactly. All 390 lazy images checked across 12 routes at 390, 745 and 1470 pixels had dimensions after the change. Checked galleries, both themes, the portrait, contact QR code and 27 local navigation journeys with chat requests intercepted. Preview clicks verified language persistence and gallery navigation.
- The public T20 `/zh` returned HTTP 200 from Shenzhen, Shiyan and two Hong Kong probes. These were HTTP probes. Repeat the [mainland carrier checks](MAINLAND-TEST.md) after release. Keep preview credentials out of public probe services.

### T22: Cold loads and koi rendering

The second mainland tests found two separate costs.

- **Initial load.** The Chinese mobile navigation trace spent 7.21 s waiting for the first byte and another 1.44 s reaching the static koi poster. English desktop spent 0.22 s and 2.29 s respectively. Both painted before the document finished transferring. Lighthouse simulated scores of 59 mobile and 56 desktop. The separate DevTools screenshots recorded LCP of 5.60 s and 9.84 s. The poster is one text node in the HTML. The animation starts later.
- **Ongoing drawing.** The previous limit was 180 columns. A 607 × 516 drawing area yielded 3,389 nonblank characters while a wider 785 × 482 area yielded 1,975. Limit density along the shorter side instead. Keep the same swim, ring, ripples and portrait. Show the poster count on first paint and sample the first settled frame on each grid, including on phones. Across ten drawing areas and 6,240 sampled frames, the highest count was 1,853. CI checks the poster and four full orbits at a lower sampling rate.

Use the [Vercel React Best Practices skill](https://github.com/vercel-labs/agent-skills/tree/18e8440f8e9eebe072fe1617bf19af957e942a97/skills/react-best-practices) in `.agents/skills` to review serialization and keep per-frame values out of React state. Combining icon runs into paths reduced the English desktop DOM from 1,134 to 837 elements. The largest measured drawing improvement came from simplifying JetBrains Mono's punctuation shaping. See the [font recipe](DESIGN.md#hero-art).

Local production builds with chat enabled. Medians of three fresh Chrome sessions per cell, 150 ms latency and 1.6 Mbps down. T21 → T22 in milliseconds. Task time covers the main thread during three seconds of swimming and excludes the worker.

| Viewport and CPU slowdown | LCP | First canvas draw | Task time |
| --- | ---: | ---: | ---: |
| English desktop 1151 × 922, 1× | 396 → 408 | 2516 → 2405 | 353 → 154 |
| English desktop 1470 × 834, 1× | 388 → 408 | 2530 → 2442 | 271 → 204 |
| English tablet 768 × 1024, 2× | 400 → 408 | 2544 → 2438 | 188 → 96 |
| Chinese phone 440 × 956, 4× | 496 → 504 | 2688 → 2581 | 505 → 178 |
| English phone 390 × 844, 4× | 468 → 460 | 2652 → 2531 | 369 → 149 |

Direct LCP barely changed. Both 440 px builds drew 60 frames over three seconds. With the other changes and the old font, task time was 413 ms. Separately, three Lighthouse 13.5 runs per build and device gave median Chinese mobile scores of 92 → 94 and LCP of 3.30 → 3.07 s. This remains below the score target of 95. English desktop held at 100.

Production T21 returned cached HTML in 229–2,168 ms across six mainland probes through Singapore and Tokyo, and 80–390 ms across two Hong Kong probes. These are HTTP timings. A cold browser request to the site icon alone took 3.05 s to first byte once, including 2.59 s for TLS. The tester's exact delay remains unconfirmed. Collect [connection timings](MAINLAND-TEST.md#separating-connection-time-from-paint) on affected networks before changing delivery providers. Compare public carrier probes before and after release. Keep the preview credentials private.

The [evening route comparison](MAINLAND-TEST.md#t22-production-route-comparison) found median time to first byte of 748 ms from mainland probes and 59 ms from Hong Kong on T21. All 96 successful direct homepage responses were cache hits. Guangzhou Telecom also saw a 10.92 s wait for a cached icon. Keep the current DNS, hosting and Hong Kong function region. A separate pre-release check returned 24/24 successful mainland responses and 12/12 from Hong Kong. Median TTFB was 324 ms and 90 ms respectively. The difference between these two T21 samples shows how much connection times vary even without a code change.

Hong Kong browser verification on 16 December 2026. Medians in milliseconds from three fresh Chromium sessions per device and build. Alternate T21 production and the protected T22 preview with the same throttling as above. Preview authentication, the disabled preview chat and the sandbox blocking Vercel's preview feedback script limit the comparison. Check the public deployment again after merging.

| Viewport | LCP | First canvas draw | Task time |
| --- | ---: | ---: | ---: |
| English desktop 1151 × 922 | 476 → 456 | 2678 → 2551 | 626 → 212 |
| English tablet 768 × 1024 | 568 → 548 | 2799 → 2675 | 605 → 368 |
| Chinese phone 440 × 956 | 764 → 716 | 3156 → 3090 | 1691 → 925 |

All six groups had a median of 60 frames in three seconds. The main improvement was lower drawing cost. These tests cannot establish faster delivery through mainland carriers.

### T23: Frontend delivery and runtime optimization

Keep Vercel, DNS, Hong Kong Functions, the original design and the koi animation. The first four phases cover the browser and local production builds. Regional testing and release remain separate.

1. **Establish a baseline.** Profile T22 at `ce2c822` with chat enabled. The static poster painted before the first canvas draw. Chrome sampled canvas text drawing as the main recurring cost during swimming. Desktop and tablet also fetched the chat bundle when the form approached the viewport.
2. **Reduce the initial document.** Keep critical styles inline. Exclude prototype, documentation and skill examples from Tailwind, load chat-specific CSS with the chat route and keep server-only translation groups out of the client provider. English HTML fell from 355,453 to 343,910 bytes before compression and from 68,650 to 66,088 bytes over local HTTP.
3. **Reduce duplicate JavaScript.** Ship grid sizing to the page and the simulation to the worker. Load the main-thread simulation only for reduced motion, development or worker failure. Keep the existing locale and chat prefetch timing. Waiting for the Ask button saved about 133 KiB on an idle desktop but increased an immediate header click from 70 to 1,119 ms. Discard that variant.
4. **Reduce per-frame work.** Encode contiguous background strips during the simulation's existing grid pass. The painter no longer scans every cell. A 785 × 482 example averaged 61 strips instead of scanning 9,780 cells per frame. Text, character counts and decoded coverage matched T22 for 4,080 frames across six hero and chat sizes, including the portrait transition. CI checks coverage through the transition.

#### Local verification

Compare production builds in Chrome with chat enabled. Alternate builds, use a fresh context, clear cookies and cache, disable the browser cache and block service workers for each run. Use 2× pixel density, 150 ms latency and 1.6 Mbps down. Observe LCP, the first canvas draw and main-thread task time for three seconds starting 1.8 seconds after that draw. Scroll the locale link and then the hero Ask button into view, waiting 2.2 seconds before each click. Measure from click to a visible destination. Require a single document navigation and exactly one question sent to a simulated stream. These timings exclude model latency.

T22 → T23 in milliseconds. Medians of three fresh sessions per viewport and build. The last row switches from Chinese to English. The others switch from English to Chinese.

| Viewport and CPU slowdown | LCP | First canvas draw | Main-thread tasks | Locale switch | Hero Ask |
| --- | ---: | ---: | ---: | ---: | ---: |
| English desktop 1440 × 900, 1× | 400 → 392 | 2670 → 2623 | 131 → 147 | 87 → 87 | 46 → 36 |
| English tablet 768 × 1024, 2× | 408 → 400 | 2686 → 2652 | 93 → 94 | 116 → 116 | 54 → 54 |
| English phone 390 × 844, 4× | 464 → 452 | 2743 → 2710 | 155 → 137 | 189 → 183 | 80 → 90 |
| Chinese phone 440 × 956, 4× | 500 → 492 | 2788 → 2751 | 171 → 166 | 153 → 157 | 83 → 94 |

The measured page and subsequent prefetches transferred 12,983 fewer bytes on English desktop and tablet, 8,760 fewer on the English phone and 8,637 fewer on the Chinese phone. The first canvas draw came 33–47 ms earlier. The median frame count stayed at 60–61 over three seconds. Task time varied and rose on desktop, so these samples do not establish a general CPU improvement. All 24 journeys used one document and sent the question exactly once.

In a separate quick-click check, open chat from the header or menu without hovering first, then close and switch language. Desktop chat opened in 63 → 64 ms and tablet in 57 → 57 ms. On a phone, opening the menu and immediately tapping chat took 1,040 ms on both builds. This path can still wait for the chat bundle. In a separate touch test, the T23 loading indicator became visible after 145 ms. Closing chat and retracing the journey with Back stayed in one document.

Compared English dark and Chinese light screens at 1440 × 900, 768 × 1024, 390 × 844, 440 × 956 and 844 × 390 with reduced motion. Across 110 screenshot pairs covering all sections, portrait, chat and return navigation, 103 matched exactly. The other seven differed by at most 62 pixels each with a maximum channel difference of 7 out of 255. Moving koi passed separate checks with normal, missing and failing workers, theme changes, resizing and offscreen pause. Local throttling cannot predict a mainland carrier's connection time.

#### Regional verification, 17 December 2026

Hong Kong Chromium 143 ran three cold sessions per device on each protected preview and on public T22, rotating the order. Use the same CPU, network and sampling settings as the local checks. The table compares the two protected builds because both have chat disabled. The public deployment has chat enabled. The sandbox blocked the preview toolbar and API requests. Browser routing can affect the applied delay. Values are medians in milliseconds.

| T22 → T23 | LCP | First canvas draw | Main-thread tasks | Locale switch |
| --- | ---: | ---: | ---: | ---: |
| English desktop 1440 × 900 | 496 → 484 | 2642 → 2624 | 289 → 291 | 138 → 124 |
| English tablet 768 × 1024 | 576 → 572 | 2970 → 2936 | 296 → 303 | 247 → 242 |
| Chinese phone 440 × 956 | 712 → 696 | 3099 → 3012 | 689 → 683 | 369 → 377 |

All 27 sessions switched locale in one document and drew 60–61 frames in three seconds. The compressed HTML body shrank by 1,359 bytes in English and 1,535 in Chinese. The first draw came slightly earlier in this sample. Task time and locale results were mixed. Chat navigation remains a local check.

Globalping used six mainland probes and two Hong Kong probes for three `/zh` requests and one `/en` request each to production and the T23 preview. Three additional mainland probes checked `/zh` once. Each probe also checked the protected T22 preview once. No credentials went to public probes.

| Network | Production HTTP 200 | Median production TTFB (ms) | T22 preview redirects | T23 preview redirects |
| --- | ---: | ---: | ---: | ---: |
| China Telecom | 7/9 | 1124 | 0/3 | 0/9 |
| China Unicom | 9/9 | 252 | 0/3 | 0/9 |
| China Mobile | 6/9 | 346 | 0/3 | 0/9 |
| Hong Kong | 8/8 | 54 | 2/2 | 8/8 |

Every successful production response hit the cache. TTFB includes DNS, TCP and TLS and excludes failed attempts. Five production requests failed across Xi'an and Liuzhou. No mainland probe received an HTTP response from either preview host. Hong Kong probes reached the sign-in redirect. Hold production until a protected route and a trusted mainland browser can verify the page.

### Later

Optional, after launch:

- **Agentic chat:** tools that let the chat open a project card or jump to a section, plus retrieval only if long-form content outgrows the prompt.
- **Python chat service:** a FastAPI or LangGraph version behind the same `/api/chat` format, as a showcase.
- **Résumé download:** the Experience chip serves an English PDF on `/en` and a Chinese one on `/zh`, once George provides them. `contact.resume` already holds one link per language.
- **Web admin:** a dashboard to configure the site and manage content, such as Payload CMS on top of the T6 content model.
- **Résumé builder:** in the admin, pick which content fills a résumé template, and generate the PDF in each language for the download chip.

## Decisions

Decided on 2026-11-03 unless marked otherwise. Where a decision replaces an earlier one, its reason says so.

| Decision | Reason |
| --- | --- |
| Use the AI SDK and DeepSeek, not OpenAI ChatKit | Upstream's chat needs Agent Builder, which shuts down on 2026-11-30, and a DeepSeek key can't replace it. The AI SDK also makes the provider easy to change. OpenAI also blocks API calls from Vercel's Hong Kong region (noted 2026-11-05). |
| Remove Clerk, and let visitors chat without signing in | Clerk only gated the chat, and it needs an owned domain, DNS records, and separate OAuth credentials in production. |
| Protect the chat with a firewall rate limit and a small prepaid balance | Needs no extra service. Vercel Hobby includes one rate-limit rule, but it has no daily limit, so the balance caps spending. |
| Don't advertise paid work | Vercel Hobby is non-commercial, and its rules count advertising a service as commercial use. |
| Try Vercel first, on a custom domain | Cheap to test and easy to reverse. `*.vercel.app` is blocked in the mainland, and Vercel doesn't guarantee availability there. |
| Keep Vercel after the mainland test (2026-11-07) | George's call. A tester and itdog's 324 probes reached the site on all three carriers, mostly in under a second. The test's gaps move to T13. |
| Don't host in mainland China for now (2026-11-05) | Hosting outside the mainland, Hong Kong included, needs no ICP filing. If T2b fails, try a no-ICP option first. Replaces the 2026-11-03 plan to fall back to mainland hosting with an ICP filing. |
| Do the i18n setup at T5, and translation at T11 | Adding it late means moving every route, redoing every section, and migrating content. |
| Keep the block that `next dev` adds to `AGENTS.md` | It points agents to docs matching the installed Next version, and committing it avoids a dirty diff after every dev run. |
| Keep the GitHub repo public | Owner's choice. Everything committed is public, so private details stay out of the repo. |
| Build our own design, and stop porting upstream (2026-11-04) | Copyright covers code, not ideas, so once no upstream-derived code remains, its permission and attribution terms no longer apply. It also avoids porting sections that a later redesign would throw away. |
| Follow a Dribbble shot's composition closely, with our own artwork and words (2026-11-05) | George's choice. Layout and grid are design ideas, while the shot's artwork, wording, and logo belong to its designer, Faza Dzikrulloh, who is credited in the footer. Replaces that morning's decision to borrow the style only. |
| Measure the grid lines from the hero headline's letters (2026-11-05) | It's what makes the reference look engineered, and George asked for it. Other display headings are sized so their letters land on the same lines. |
| Keep English display words on the Chinese page, the hero title included (2026-11-05) | George's choice. The Chinese heading beside each graphic carries the meaning. Replaces setting the Chinese hero title on its own. |
| Design in HTML first, then capture it into Figma (2026-11-05) | Figma's Starter plan caps MCP read calls at about 20 a month, but creating files and capturing pages aren't counted. The HTML page also serves as the reference for T5 and T8. |
| Light and dark themes with a switch (2026-11-05) | George asked for both. The page follows the system setting until the visitor picks one. Replaces that morning's decision to leave the toggle out. |
| Replace Sanity with typed content files in the repo (2026-11-05) | One editor, little content, rare changes. Files need nothing running, keep pages fully static for mainland visitors, get version history and rollback from git, turn translation into a reviewable diff, and let the Chinese font be trimmed at build time. Payload CMS can sit on top later if a web admin is wanted. Replaces the 2026-11-03 decision to keep Sanity. |
| Give the chat full context, not RAG (2026-11-05) | The content fits easily in `deepseek-flash`'s 1M-token context and caches cheaply. Retrieval can miss facts, and DeepSeek has no embeddings API. |
| Keep the chat in TypeScript (2026-11-05) | One codebase and one deploy. A Python service can replace it later behind the same API. |
| Link to email and WeChat at launch, and add a contact form later (2026-11-05) | Less to build and to protect from spam. A later form sends email and stores nothing. Replaces the 2026-11-03 plan to build the form before launch. |
| The AI twin speaks as George, in the first person (2026-11-06) | George's choice. The site already speaks in his voice ("Ask my AI twin"), and visitors call him "you". The twin never commits to offers, interviews, start dates, or pay, and says it's an AI when asked. Replaces that day's choice of the third person. |
| Keep a visitor's conversation for the browser tab (2026-11-06) | George's choice. It survives a reload and ends with the tab, and nothing is stored on the server. |
| While the chat is off, keep the twin window and say it's offline (2026-11-06) | George's choice. The hero keeps its design, and visitors get the email address instead. |
| The chat gets its own page, not a pop-up (2026-11-07) | On phones the pop-up fought the keyboard and the page behind it. A page scrolls normally, the back button leaves it, and the AI SDK loads only there. Replaces T9's side panel. |
| Drop the photo in characters (2026-11-07) | George's choice. It waited for the photo to load, which left the ring hanging on slow networks. The ring now fades with the fish and the photo fades in. |
| No shadcn/ui for now (2026-11-07) | The phone bugs were iOS zoom, keyboard, and tiny-font quirks that a component library doesn't fix, and the chat page needs no dialog. |
| Convert images to ASCII art while the site builds, with sharp (2026-11-06) | George's choice. The art ships in the HTML, so visitors download no converter and see it before any script runs. Next already installs sharp for its own image resizing, so it adds no new package to the install. |
| Feature three projects on the home page, and list the rest on a projects page (2026-11-09) | Replaced on 2026-11-10 by the GitHub link below. George's choice. Recruiters skim the home page, while engineers who want more open the list. Each project shows George's part, so the longer list doesn't read as padding. The AI twin knows every project either way. |
| The consolidated profile is a source for the site, not a résumé (2026-11-09) | George will write a résumé for each role he applies for. The profile lists what he did and what the evidence supports. |
| Feature Starlink, this site, and CodeArmour (2026-11-09) | George's choice. A client project, an AI product, and a team project with a different kind of build. PigStar moves to the projects page, which became a link to GitHub on 2026-11-10. |
| Restyle Selected work closer to the concept (2026-11-10) | George's request after comparing them. The structure was already the concept's; the heading weight, the row type scale, the plain screens, and the well's grey were not. The display typeface stays Archivo, because the grid is measured from it. |
| Open links to other sites in a new tab (2026-11-10) | George's request. Visitors keep their place on the portfolio, and screen readers hear that a new tab opens. |
| Link to GitHub for the other projects, instead of a projects page or a list (2026-11-10) | George's choice. Beyond the three featured, the projects are coursework and learning work without screenshots. A page was too much for them, and a list on the home page was still more than recruiters need. One button under Selected work points the curious to GitHub, and the twin knows every project. |
| Make links in the twin's replies clickable, for George's links only (2026-11-10) | George's request. The twin can point visitors to a section or a project's site. Only links in `content/` and the home page's sections become links, so a made-up or injected URL can't send visitors elsewhere. |
| Draw project screenshots as pixel art, with the real one on hover (2026-11-10) | George's choice. Characters were too rough at this size to show a screenshot. The pixel art keeps the site's look, and the real screenshot is a hover or a tap away. |
| Show the independent AI support work in Experience (2026-11-09) | George's choice. It fills 2026, and it's described as past work that is paused, so it doesn't advertise a service. |
| Replace the skills words "AI agents" and "Data & cloud" with "AI apps" and "Motion & UI" (2026-11-09) | The profile has no agent work beyond a learning notebook, and no cloud work. Motion is shown by the Meizu pages and this site's koi. |
| Open to remote and overseas roles as well as on-site in Shenzhen (2026-11-09) | George's answer. The profile and the twin say so. |
| Link PigStar's source only (2026-11-09) | George's choice. Its demo sits behind a Vercel login. |
| Leave the résumé chip until the PDFs exist (2026-11-09) | George's choice. He'll provide an English and a Chinese résumé later, and an admin may generate them from content. |
| Use `georgeluo.dev` as the domain (2026-11-06) | George's choice, after `georgeluo.com` turned out to be taken. Hosting in Hong Kong needs no ICP filing, so the missing ICP route only matters if the site ever moves into the mainland. Replaces the plan to buy a `.com`. |

## Open items

| Item | Needed by | Owner |
| --- | --- | --- |
| Provide an English and a Chinese résumé PDF for the download chip | Later | George |
| Delete the Clerk app and remove its keys from `.env.local` | Now | George |
| Delete the Sanity project and remove its values from `.env.local` | Now that T4 is done | George |
| Capture the hero and Selected work into Figma again, from the prototype, once the Starter plan's MCP limit resets: the frames captured on 2026-11-10 still show the wells bleeding to the page edge and rules between the rows, the hero's old placeholder statement, and no GitHub link under Selected work | Next Figma session | Claude |
| Delete the five empty text layers that the 2026-11-10 capture left beside the Figma frames | Any time | George |

## Baseline measurements

Taken on 2026-11-03 at `checkpoint/baseline`.

| Check | Result |
| --- | --- |
| Build and type check | Pass |
| Biome | 23 errors, 8 warnings |
| Production audit | 258 advisories: 8 critical, 101 high, 126 moderate, 23 low |
| Sections built | 1 of 12 (Hero) |
| Sanity content | 109 published sample documents in a public dataset named `development` |

## After T1

Taken on 2026-11-03 on `chore/t1-upgrade-deps`.

| Check | Result |
| --- | --- |
| Build and type check | Pass |
| Biome | 19 errors, 7 warnings |
| Production audit | 1 advisory: 1 moderate (`minimatch`) |
| Full audit, including dev dependencies | 2 advisories: 1 moderate (`minimatch`), 1 low (`deepmerge`, no fix published) |
| Third-party hosts contacted by the public page | `*.api.sanity.io` only, from `SanityLive` (removed in T4) |
| Studio in a real browser | Login, saving a draft to Sanity, and discarding it all work |
| Fresh clone with a frozen install and no Clerk keys | Build, type check, and typegen pass |

## After T2a

Taken on 2026-11-03 on `chore/t2-lint-ci`.

| Check | Result |
| --- | --- |
| Biome | 0 errors, 0 warnings |
| CI steps in a fresh clone with only the workflow's values | Install, lint, build, and type check pass |
| CI on GitHub | Pass, on commit `6e42f8f` |

## After T4

Taken on 2026-11-06 on `chore/t4-remove-upstream`.

| Check | Result |
| --- | --- |
| Build, type check, and Biome | Pass, 0 errors, 0 warnings |
| Production audit | No known vulnerabilities |
| Full audit, including dev dependencies | No known vulnerabilities |
| Dependencies | `next`, `react`, `react-dom`, plus dev tools. Sanity, `styled-components`, shadcn, Radix, Motion, and their helpers are gone, along with the `pnpm.overrides` for the Sanity CLI |
| Third-party hosts contacted by the public page | None. The placeholder uses system fonts |
| Routes | `/` only. `/studio` is gone |

## After T5

Taken on 2026-11-06 on `feat/t5-foundations`.

| Check | Result |
| --- | --- |
| Build, type check, and Biome | Pass, 0 errors, 0 warnings |
| Routes | `/en` and `/zh`, both static. `/` redirects by the browser's language |
| Header and footer | Checked at 1440, 768, and 390, in both languages and both themes, with the phone menu |
| Third-party hosts contacted by the page | None. Archivo and JetBrains Mono are self-hosted, and Chinese uses system fonts |

## After T6

Taken on 2026-11-06 on `feat/t6-content-files`.

| Check | Result |
| --- | --- |
| Build, type check, and Biome | Pass, 0 errors, 0 warnings |
| A project title with only Chinese | Fails the type check: `Property 'en' is missing` |
| `/zh` with the Chinese intro removed, then set to "" | Shows the English intro both times |
| Content without Chinese yet | The start date and the résumé link, which fall back to English |
| Saved theme after switching language | Kept both ways, with no console errors. Before this fix, the switch cleared it and React warned about the theme script |

## After T7

Taken on 2026-11-06 on `feat/t7-ascii-art`.

| Check | Result |
| --- | --- |
| Build, type check, and Biome | Pass, 0 errors, 0 warnings |
| Layout shift | None at 375, 768, and 1440: every element sits in the same place with scripts on and off |
| Fixed art against the prototype | The ripples and the orbit object match `design/ascii.js` character for character |
| Photo reveal | Works both ways in both languages and both themes. With reduced motion, the photo swaps in without the animation |
| Page size | `/en` is 71 KB of HTML, 13 KB compressed, with the art. The koi code adds 32 KB of JavaScript before compression |
| Third-party hosts contacted by the page | None. The photo comes from `/_next/image` about 2 seconds after load |

## After T8

Taken on 2026-11-06 on `feat/t8-sections`.

| Check | Result |
| --- | --- |
| Build, type check, and Biome | Pass, 0 errors, 0 warnings |
| Sections against the prototype | Every measured element in the hero, Selected work, Skills, Experience, Contact, and the footer sits at the same position and size at 375, 768, and 1440. The exceptions are on purpose: the first project's placeholder screenshots, and the art button on phones (see T7) |
| Layout shift | None: with scripts off, every section starts where it does with scripts on |
| Chinese page | One `h1` and an `h2` per section, all in Chinese, with the English display words hidden from screen readers. No duplicate IDs |
| Page size | 175 KB of HTML, 27 KB compressed, with all the art |
| Third-party hosts contacted by the page | None |

## After T9

Taken on 2026-11-06 on `feat/t9-chat`.

| Check | Result |
| --- | --- |
| Build, type check, and Biome | Pass, 0 errors, 0 warnings |
| Test set (`pnpm chat:test`) | 38 of 38: on-topic, first-person, private, commitment, off-topic, and jailbreak questions in English and Chinese |
| Chat in the browser | Opens from the hero, header, phone menu, and contact panel. Streams replies, shows declines in grey, closes with Esc, and keeps the conversation through a reload |
| Chat switched off | The twin window says it's offline and offers email, the Ask links go to it, and `/api/chat` answers 503 |
| API key | Not in any built file, for the browser or the server |
| Still to do | Stream replies from a mainland network, and add the firewall rate limit, once the site is deployed (T2b) |

## After T2b

Taken on 2026-11-06 on `main` at `3d2e41e`, and on mainland networks on 2026-11-07.

| Check | Result |
| --- | --- |
| Deployment | `georgeluo.dev` on Vercel's Hobby plan, built from `main` in about a minute. `www.georgeluo.dev` redirects to it, and `/` redirects by language |
| Functions | Run in `hkg1` (Hong Kong), set by `vercel.json`. The `x-vercel-id` header on `/api/chat` shows it |
| Pages | `/en` and `/zh` load over HTTPS |
| Third-party hosts contacted by the page | None. A real browser load made 16 requests, all to `georgeluo.dev`, with no console errors |
| Rate limit | One rule on `/api/`: 20 requests a minute per IP. Of 30 quick requests, 20 got through and 10 got `429` |
| Chat | On in production, with the key set for Production only. A 5-question check from outside the mainland passed: an answer, a Chinese reply, the AI disclosure, two declines, and no leaked instructions. Replies streamed in 25 to 41 chunks, and the first words came after about 2 seconds. The full 38-question set can't run against the live site because of the rate limit, and it passes on the dev server |
| Mainland networks | Passed on 2026-11-07. A tester in Guangdong: China Mobile data in about 3 seconds and broadband in about 1, with the chat answering within a second, at night and in the morning. itdog: 316 of 324 probes on all three carriers, averaging 0.73 seconds. Details in [MAINLAND-TEST.md](MAINLAND-TEST.md) |

## After T9b

Taken on 2026-11-07 on `fix/t9b-phone-fixes`, in a desktop browser at phone and desktop sizes, and in Safari on an iPhone 17 simulator (iOS 27.2), with taps and typing.

| Check | Result |
| --- | --- |
| Build, type check, and Biome | Pass, 0 errors, 0 warnings |
| Koi on a 375px phone | 106 columns instead of 180, so about a third of the characters each frame. A frame took 2.9 ms here, against 5.1 ms for the full desktop grid |
| Ring | Rows land exactly where the art expects in Chrome, so it needs no stretch there. Browsers that round tiny fonts get stretched back onto the grid. In iOS Safari the ring comes out round, where George's iPhone showed it about 10% wider than tall |
| Chat page on iOS | Header, close button, chips, and the Send square line up as in Chrome. A hero chip opens the chat with its question answered. Tapping the question box doesn't zoom the page, a long question wraps to two lines with the box just above the keyboard, and Send posts it and hides the keyboard |
| "Show my face" on iOS | The fish and ring fade out together, and the photo shows about a second after the tap |
| "Show my face" | The ring fades with the fish, and the photo shows about a second after the press |
| Chat | Opens as its own page from the hero, header, menu, and contact panel. A question asked in the hero arrives and is answered, with no sideways scrolling at phone width and no console errors. Section links and the language switch work from it |
| Home page scripts | The AI SDK's chunk loads only on the chat page |
| Chat page layout | The close button sits exactly under the header's last cell at 375 and 768 (both 48px). The title bar stays under the header and the question box at the bottom while a long conversation scrolls, with the side lines unbroken. At 1280 the column is 760px with its own borders |
| Question box | Shift+Enter adds a line and the box grows; Enter sends both lines, and the box shrinks back. Three lines leave the suggestions and Send in their own row, at 375 and 1280 |
| Send and suggestions | At 375 the three suggestions fit beside a 44px Send square, with no sideways scroll. At 768, "Send" with the up arrow. The suggestions read as chips in both themes |
| Thinking | "Thinking" with three hopping squares shows as soon as a question is sent, in English and Chinese |
| Decline marker | Removed from replies wherever it appears, in six chunked test cases. A reply that starts with it is still marked as declined, and a mixed reply isn't |
| Test set (`pnpm chat:test`) | 38 of 38 on the dev server, plus a new mixed-question case |
| Photo | Requested at 640px wide on a 375px phone, as AVIF where the browser takes it |

## After T10

Taken on 2026-11-09 on `feat/t10-real-content`, and again on 2026-11-10 after the review changes.

| Check | Result |
| --- | --- |
| Build, type check, and Biome | Pass, 0 errors, 0 warnings |
| Test set (`pnpm chat:test`) | 51 of 51 on the dev server, with 12 new cases: location, remote work, Meizu, George's part in CodeArmour, Starlink built solo, languages, education, two on the 2025 break (declined), Starose AI, an invented speed-up it must not give, and Starlink in Chinese. In 4 of 5 runs after the review; the fifth declined the speed-up question instead of answering it |
| Skills stack | At 1440 and 768, the A of "Apps" is on L2, its second P on L3, and the M of "Motion" on L1, each within 0.03px. No sideways scroll at 375 |
| Selected work | The three featured projects with their parts and screenshots, at 1440 and 375, in both languages |
| Experience | Four roles and two degrees, newest first, with years |
| Third-party hosts contacted by the page | None |
