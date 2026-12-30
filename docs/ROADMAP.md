# Roadmap

## Current work

| Task | Status | Branch or checkpoint |
| --- | --- | --- |
| T23 Frontend delivery and koi rendering | Merged | `checkpoint/t23` |
| T24 Simplify documentation and workflow | Complete | `checkpoint/t24` |
| T25 Restore portfolio UX | Complete | `checkpoint/t25` |
| T26 Start koi earlier and reduce repeat requests | Complete | `checkpoint/t26` |
| T27 Preserve navigation position and reuse images | Complete | `checkpoint/t27` |
| T28 Adapt background loading to page speed | Complete | `checkpoint/t28` |
| T29A [Compare static asset delivery](archive/MAINLAND-RESULTS.md#t29a-static-asset-delivery) | Closed | `checkpoint/t29a` |
| T30 Share the React app for design review | Complete | `checkpoint/t30` |
| T31 Navigation feedback and progressive zoom | Complete | `checkpoint/t31` |
| T32 Reuse homepage routes and screenshot previews | Complete | `checkpoint/t32` |
| T33 Simplify background loading and CSS delivery | Complete | `checkpoint/t33` |
| T34 Remove the unused chat stylesheet preload | Complete | `checkpoint/t34` |
| T35 Reduce project image and initial JavaScript downloads | Complete | `checkpoint/t35` |
| T36 Stabilize previews, icons and headline typography | Complete | `checkpoint/t36` |
| T37 Project images, font loading and network testing | Complete | `checkpoint/t37` |
| T38 Homepage delivery and first project navigation | Complete | `checkpoint/t38` |
| T39 Hero headline typography | Complete | `checkpoint/t39` |
| T40 Codebase cleanup and organization | Complete | `checkpoint/t40` |
| T41 Chat and gallery refactor | Complete | `checkpoint/t41` |
| T42 Mobile chat layout | Complete | `checkpoint/t42` |
| T43 AI chat actions | Complete | `checkpoint/t43` |
| T44 Hybrid chat replies | Complete | `checkpoint/t44` |
| T45 Session memory and page context | In review | `feat/t45-session-context` |
| T46 Project chat entry and contextual suggestions | Awaiting content review | — |
| T47 Project evidence and comparisons | Planned | — |
| T48 Recruiter assistant | Planned | — |
| T49 Contact message preparation | Optional | — |

**T24** keeps the [workflow](../AGENTS.md) and this roadmap short. Move completed task details, measurements and superseded decisions to the archive. Keep new entries here to a short scope, status and reference.

**T25** keeps the headline visible while the still koi start swimming. The portrait and project images load ahead of interaction. Chat and language prefetching can start while images are still downloading.

**T26** starts the koi independently of React and lets a ready portrait appear while the animation loads. It combines seven organization logos in one sheet and versions images for repeat visits.

**T27** keeps the current section, expanded roles and selected screenshot across language changes and chat returns. Previews and galleries share image widths and respect the source resolution.

**T28** reduced the translations sent to the browser and tried inline CSS and page speed checks for prefetching. T33 revisits those delivery choices.

**T31** added pending navigation feedback in the header and kept previews visible while larger screenshots load. Chat shares suggestion buttons independently of the homepage form.

**T32** prepares the return route after leaving home. Galleries reuse decoded homepage previews, cancel abandoned zoom requests and provide a direct image link before React is ready.

**T33** restores Next.js prefetching for visible links and cacheable stylesheets. The [connection check](../components/layout/prefetch.ts) skips route prefetching on Data Saver and 2G and resumes when conditions improve. Logo sheets load early at low priority. Galleries prepare the second screenshot and show loading feedback when no preview is available.

**T34** includes the small chat styles in the shared stylesheet so prefetching chat no longer preloads a separate CSS file. Chat JavaScript stays route-specific.

**T35** shows responsive screenshots without pixel masks, reuses homepage previews in galleries and embeds tiny placeholders for extra slides. Precompiling English and Chinese messages reduces the initial JavaScript bundle. Shared CSS stays cacheable.

**T36** loads new screenshots near the viewport and shows previously loaded previews immediately on return. Small interface icons render inline. The WeChat button prepares its QR code nearby, and the headline keeps its first visible font on slow connections.

**T37** starts low-priority previews as projects approach, caps zoom images at 1920px and removes the monospace font preload. The local test panel measures early taps, rotates the first project and identifies cached script reuse. Carrier performance remains unverified.

**T38** prepares timeline dates and positions at build time and prefetches one approaching project route to load the shared gallery script earlier. Chat prefetching and the cacheable stylesheet stay unchanged. The local panel waits for React to enable the contact form before testing the theme button.

**T39** embeds the hero's Archivo characters in the stylesheet so the headline can render while the full font downloads. The local panel checks the rendered font separately from changes in text width.

**T40** groups components by feature and simplifies localized routes. Featured projects require a preview and case study. Run `pnpm test` for all offline tests.

**T41** separates chat session handling, message rendering and composition. The gallery and lightbox share preview rendering and a single slide selection.

**T42** moves the koi into the [chat header](../app/styles/chat.css) on phones below 640px, aligned under the theme and close buttons. The title and online status share the remaining space. Keep the tablet and desktop layouts, thinking animation and reduced motion behavior.

**T43** adds up to three [chat actions](CHAT.md#reply-actions) per reply. Email opens the [website form](../components/contact/contact-form.tsx) when available. WeChat opens its QR dialog. Visitors can jump to a project gallery, browse selected work or find more projects on GitHub. Replies guide visitors to the relevant action without duplicating links. Bilingual conversations test repeated suggestions and follow-ups as the topic changes.

**T44** keeps one [hybrid chat workflow](CHAT.md#reply-actions) after [comparing the prototypes against T43](archive/T44.md). Phase 4 separates the provider, marker parser, typed action policy and localized presentation. It keeps complete exchanges in the model history and upgrades saved tabs to a versioned format. Hiring questions offer available contact options while explicit channel requests keep one button.

**T45** keeps the [project, topic, intent and reply language](CHAT.md#saved-conversations) in the current tab. Opening chat from a case study sets the project for follow-ups. Visitors can refer back beyond five exchanges and reset chat from the header. [Phase 2](archive/T45.md) separates what a reply is about from which buttons it shows, including when a visitor copies a project link or switches language.

**T46** starts with a review of the public profile and each featured project. Check available source code, distinguish George’s work from team outcomes and identify evidence recruiters can verify. Wait for George to confirm publishable facts and the English and Chinese questions for each project before implementation.

1. Add an inline AI twin entry with two suggested questions and a custom question field on each case study. Include a compact shortcut on smaller screens. Carry the project into chat and preserve the reading position on return.
2. Share one suggestion policy across case studies and chat. Offer only questions the twin can answer from approved public content, with no extra model call.
3. Show the active project in chat and adapt follow-ups to the conversation. Keep default suggestions for fresh chats. Test both languages, repeated questions, project changes, reset and disabled chat.

**T47** links claims to published project evidence and lets visitors compare projects by contribution, technology and scope. Use the same typed content as the portfolio and identify missing details.

**T48** helps recruiters compare a job description with the public profile. Show relevant experience, supporting projects and requirements without published evidence. Review input limits and privacy first. Do not retain job descriptions or make hiring commitments.

**T49** optionally prepares a message from relevant conversation details at the visitor's request. Let the visitor review and edit it in the Write form. Only the visitor can send it.

## Current decisions

- Keep one production deployment on Vercel Hobby at `georgeluo.dev`. Prefer free hosting. Revisit paid options only if they demonstrate a substantial improvement for mainland visitors while preserving global access.
- T35 sets the [Function region](../vercel.json) to Singapore (`sin1`) for an experiment. Compare chat and contact API timing with Hong Kong (`hkg1`) separately from static pages and CDN image delivery.
- Serve both languages and all browser assets from the same site. The static portfolio and AI twin share typed public content. Chat and contact share the production `/api/` rate limit.
- Use the [design guide](../design/README.md) and `pnpm design` to review the current branch. The T3 and T18 prototypes are preserved in `checkpoint/t28`.

## Later

- George will provide English and Chinese résumé PDFs for the localized download link.
- Other ideas remain unscheduled, including a Python chat service, web editing and résumé generation. Revisit the architecture before adding a CMS or retrieval.
- The [previous open items](archive/T0-T18.md#open-items) include Clerk, Sanity and Figma cleanup. Verify their status before acting.

## History

Consult individual sections only when they bear on the task.

- [T0–T18 releases](archive/T0-T18.md), [decision history](archive/T0-T18.md#decisions) and [early measurements](archive/T0-T18.md#baseline-measurements)
- [T19–T23 performance changes and benchmarks](archive/T19-T23.md)
- [Mainland carrier results](archive/MAINLAND-RESULTS.md) and [test method](MAINLAND-TEST.md)
