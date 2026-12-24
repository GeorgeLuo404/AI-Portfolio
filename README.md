# George Luo’s portfolio

Explore my projects and engineering experience in [English](https://georgeluo.dev/en) or [中文](https://georgeluo.dev/zh). My AI twin answers questions about my work using the same public profile as the site. Try the [English chat](https://georgeluo.dev/en/chat) or [中文对话](https://georgeluo.dev/zh/chat).

## Run locally

Use Node.js 26 and pnpm 10.31.0. With nvm, run `nvm install` from the repository root on first setup, then `nvm use` in each new shell. If pnpm is missing under Node 26, run `npm install --global pnpm@10.31.0` once.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:3000](http://localhost:3000). The home route selects a language from the browser’s preferences. Both languages have a switch in the header.

For design review, use `pnpm design` in place of `pnpm dev`. It runs the same React pages with live updates at [English](http://127.0.0.1:4321/en) and [中文](http://127.0.0.1:4321/zh). The [design guide](design/README.md) covers the grid, components and review workflow.

Chat is optional for local development. To enable it, copy `.env.example` to `.env.local`, set `CHAT_ENABLED=true`, add your server-side `DEEPSEEK_API_KEY`, and restart the server. See [the chat guide](docs/CHAT.md) for the API contract and production switch.

## Edit and verify

The Next.js site and the AI twin share the typed English and Chinese profile in `content/`. Interface text lives in `messages/`. Fonts and images are served from the site’s own domain.

```bash
pnpm test
pnpm build
pnpm exec tsc --noEmit
pnpm lint
```

`pnpm test` runs the chat, contact and koi tests offline. CI runs the same checks.

After editing the profile or chat instructions, run `pnpm chat:test` against a chat-enabled local dev server. Each test sends a real request to DeepSeek.

The [roadmap](docs/ROADMAP.md) tracks releases, and the [mainland test guide](docs/MAINLAND-TEST.md) links to [carrier results](docs/archive/MAINLAND-RESULTS.md).

## Troubleshooting

If the dev server compiles for minutes or logs `Can't resolve 'tailwindcss'`, the `.next` cache is stale. Stop the server, delete `.next`, and start it again.

If `tsc` reports a missing module in `.next/dev/types` after a route is deleted, the generated types are stale. Delete `.next` and run it again. Route types such as `PageProps` come from Next, so after deleting `.next`, run `pnpm exec next typegen` or a build before `tsc`.

React clears every attribute on `<html>` that it didn't render itself whenever the layout remounts, such as after switching language. Anything a script sets there, like the theme, has to be set again from a client component (see `components/layout/theme-toggle.tsx`).

The koi only move while the page is visible. Some embedded browsers, such as Claude's preview pane, report a shown page as hidden and run almost no animation frames. In development, run `KOI.step(seconds)` in the console to move them on by hand.
