# Portfolio workflow

Read [the current roadmap](docs/ROADMAP.md) first. Open only relevant guide sections and skill rules. Use the archives for specific historical questions.

## Delivery

- Use pnpm and the Node major in `.nvmrc`. Keep local, CI and Vercel runtime pins aligned. See [setup and troubleshooting](README.md).
- Work on one roadmap task per branch, `<type>/t<N>-<slug>`. Update its roadmap status on that branch. Write commits as `type: Summary`.
- Ask before pushing, opening a PR, deploying or changing an external account. Merge with `git merge --no-ff`, then tag the merge `checkpoint/t<N>`. To undo a task, use `git revert -m 1 <merge commit>`.

## Verification

- Before finishing, run `pnpm build`, `pnpm exec tsc --noEmit` and `pnpm lint`. For Markdown spacing, run `pnpm exec markdownlint-cli2 --fix` and review the diff.
- For UI changes, check the affected flow in a browser and inspect the console for hydration errors. Use normal CI and one focused browser check by default. Reserve repeated benchmarks, [carrier tests](docs/MAINLAND-TEST.md) and test infrastructure for a specific issue or request. Summarize results briefly.
- After changing content or chat instructions and before enabling production chat, run `pnpm chat:test` against `pnpm dev` with `CHAT_ENABLED=true`. The live API rate limit blocks a full run.

## Product constraints

- Keep the site non-commercial and portable. Keep Vercel APIs out of app code. Self-host browser resources, use `next/image` and check mainland China reachability before adding scripts, fonts, images or APIs. No external browser dependencies or analytics.
- The repo is public. Keep secrets, visitor data and private details out of content, prompts and commits. Never log or store visitor input. Document new variables in `.env.example` and never prefix server secrets with `NEXT_PUBLIC_`.
- Put public facts in typed `content/` and interface text in `messages/`. Supply English and Chinese together. Both the site and chat use `getContent(locale)`. No CMS or content database.
- Follow the [chat contract](docs/CHAT.md). Use the AI SDK with `@ai-sdk/deepseek`, the full public profile in the system prompt and a stable `/api/chat` format. No retrieval. Write original code, schemas, prompts and content.

## UI

- Follow [the design guide](design/README.md) for the grid, both themes and locales. Preview the shared React pages with `pnpm design`. Keep Faza Dzikrulloh’s credit. Never copy the reference artwork, wording or logos.
- Recalculate display sizes from the hero grid when heading words change. In Chinese sections, pair the English graphic (`aria-hidden`, `lang="en"`) with a Chinese `h2`.
- Prefer equivalent Tailwind utilities and named theme tokens. Preserve measured grid and header pixels, locale line heights and the iOS 16px field minimum in `app/globals.css`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
