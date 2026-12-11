# George Luo’s portfolio

Explore my projects and engineering experience in [English](https://georgeluo.dev/en) or [中文](https://georgeluo.dev/zh). My AI twin answers questions about my work using the same public profile as the site. Try the [English chat](https://georgeluo.dev/en/chat) or [中文对话](https://georgeluo.dev/zh/chat).

## Run locally

Use Node.js 26 and pnpm 10.31.0. With nvm, run `nvm install` from the repository root on first setup, then `nvm use` in each new shell. If pnpm is missing under Node 26, run `npm install --global pnpm@10.31.0` once.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:3000](http://localhost:3000). The home route selects a language from the browser’s preferences. Both languages have a switch in the header.

Chat is optional for local development. To enable it, copy `.env.example` to `.env.local`, set `CHAT_ENABLED=true`, add your server-side `DEEPSEEK_API_KEY`, and restart the server. See [the chat guide](docs/CHAT.md) for the API contract and production switch.

## Edit and verify

The Next.js site and the AI twin share the typed English and Chinese profile in `content/`. Interface text lives in `messages/`. Fonts and images are served from the site’s own domain.

```bash
pnpm build
pnpm exec tsc --noEmit
pnpm lint
```

After editing the profile or chat instructions, run `pnpm chat:test` against a chat-enabled local dev server. Each test sends a real request to DeepSeek.

The [design notes](docs/DESIGN.md) explain the grid and koi animation. The [roadmap](docs/ROADMAP.md) tracks releases, and the [mainland test log](docs/MAINLAND-TEST.md) records network checks.
