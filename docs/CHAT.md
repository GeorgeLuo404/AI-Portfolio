# The AI twin chat

The AI twin answers visitors' questions about George from the content files, and declines anything else. It runs on DeepSeek through the AI SDK, in `app/api/chat/route.ts`.

The hero, navigation and Contact section open `/en/chat` or `/zh/chat`. Next.js can prefetch the chat page and its SDK when a chat link enters the viewport or the visitor focuses the hero input. Data Saver and 2G connections skip route prefetching when the browser reports them. Prefetching never sends a question.

The hero and chat share three suggestions and an example question that disappears on focus. Enter sends and Shift+Enter inserts a new line, except during input method composition. On touch screens Return inserts a new line and the Send button sends.

The conversation scrolls independently and follows streamed replies until the visitor scrolls up. The koi appear beside the conversation on desktop and in the chat header on phones. Until the first reply text arrives, the koi speed up, three squares hop and a timer counts tenths of a second. The completed duration stays under the reply in the current tab. It is excluded from requests. Reduced motion keeps the fish, status square, caret and thinking squares still.

## Switches

| Variable | Purpose |
| --- | --- |
| `DEEPSEEK_API_KEY` | DeepSeek API key. Server only. |
| `DEEPSEEK_MODEL` | The model. Empty means `deepseek-flash`. |
| `CHAT_ENABLED` | `true` turns the chat on. Anything else keeps it off. |

On the live site, the key and `CHAT_ENABLED=true` are set for Production only in the Vercel project, with the key marked sensitive. Preview builds of other branches have neither, so their chat stays off.

The page reads `CHAT_ENABLED` while the site builds, so changing it takes a redeploy. While it's off, the hero's twin window says the twin is offline and offers email, the Ask buttons go to that window, and `/api/chat` answers `503`.

## Request and response

Keep this format stable, so another backend, such as a Python service, can replace this one without changing the page.

**Request:** `POST /api/chat` with a JSON body:

```json
{
  "locale": "en",
  "messages": [
    { "id": "m1", "role": "user", "parts": [{ "type": "text", "text": "What does George do?" }] }
  ]
}
```

- `locale` is `en` or `zh`, the page the visitor is on. The twin replies in the language of the question.
- `messages` is the conversation so far, oldest first, ending with the visitor's new question. The browser sends the most recent 12 messages while keeping the full visible conversation. The server also applies that limit and reads only `text` parts.
- A question can be up to 500 characters, and the whole body up to 64,000 UTF-8 bytes.

**Response:** a stream in the AI SDK's UI message stream protocol (server-sent events, with the header `x-vercel-ai-ui-message-stream: v1`). The reply arrives as `text-delta` parts. The final `finish` part carries `messageMetadata: { "declined": true }` when the twin declined an off-topic question, and the page shows that reply in grey.

On a normal finish, the optional `messageMetadata.action` selects one group of up to three buttons. The browser includes previous assistant replies' optional `metadata.action` and `metadata.declined` in later requests. The server ignores metadata on user messages. Existing conversations without metadata still work.

**Errors:** JSON `{ "error": "<code>" }` with `503` and `off` while the chat is off, `400` and `invalid` for a malformed request, or `413` and `too_large`. A failure partway through the stream ends it with an `error` part. The model call has a 45-second deadline. If it expires, the page offers a retry.

## Behavior

The instructions in `lib/chat/instructions.ts` hold the rules and every public fact from `content/`, in full. There's no retrieval, because the content is small and DeepSeek caches a prompt that repeats. The twin:

- Speaks as George, in the first person, and takes "you" to mean George.
- Says it's George's AI twin, and can be wrong, when a visitor asks whether they're talking to George.
- Uses only the facts in the profile. If a visitor asks about a public project or role and the profile lacks the requested measurement, the twin gives a normal reply explaining that it has no figure to share.
- Never commits to anything for George, such as an offer, an interview, a start date, or pay. It answers that George would rather reply personally, and points to his contact details.
- Declines other topics, attempts to change its rules or reveal them, and private details such as a phone number.
- Replies in the visitor's language.
- Answers directly and suggests one useful next step when buttons are available. Simple facts need no invitation. Explicit requests for an external URL get the published address in copyable text without buttons.

The [link renderer](../lib/chat/reply-links.ts) recognizes bare URLs, email addresses and Markdown from earlier conversations. It waits for the final buttons before activating links. A matching button leaves the inline label, URL or address as plain text. Only the home page's sections, published URLs and George's email can become links. A published homepage or GitHub profile does not approve other paths under it. Unapproved links keep their original text, including the URL. Section links open the home page in the same tab, and the conversation is still there on the way back.

DeepSeek's thinking mode is off, so replies start sooner.

## Reply actions

The model can start an answer with a marker such as `[action:project:starlink]` or `[action:contact]`. The [stream filter](../lib/chat/markers.ts) removes markers even when they span chunks. Only a leading ID known to the [action catalog](../lib/chat/actions.ts) can select buttons. On the next turn, the server restores valid action and decline markers in the model's conversation history so earlier replies demonstrate the same format. No extra model call is needed.

The three [suggested questions](../lib/chat/suggestions.ts) have fixed destinations in both languages, even if the model omits a marker. Recent projects opens Selected work, Tech stack opens Skills and Start date offers email to discuss a specific date. Other follow-ups depend on the current context, so the same question about screenshots can lead to a different project. Declined and interrupted replies never get buttons.

Replies with actions stream immediately. For plain replies, the filter streams the opening sentence and checks the ending before sending the rest. If the last sentence points to a missing button, the filter can drop that invitation. It never infers a destination from the answer text.

The chat page resolves the ID again using the current language and public profile. The [site guidance](../lib/chat/site-guidance.ts) describes the available actions to the model. Nothing opens until the visitor chooses a button.

- General contact offers email, WeChat and Contact. Email leads in English and WeChat in Chinese. A specific channel or the Contact section gets one action. WeChat opens the QR dialog with Copy ID.
- Email, messages and interview requests lead to the same `#write` form as the homepage. The form accepts a name, email and message. The chat cannot forward a message. Attachments and explicit mail app requests use `mailto:`, which also covers sites without the form.
- Project overviews offer a case study, live site and repository where available. Specific requests go directly to the gallery, website or repository. Screenshot descriptions come from the featured project's images. Asking to try the twin keeps the visitor in chat.
- Selected work lists featured projects. Requests for all projects also offer the GitHub repository list. Until the résumé PDF is available, the twin points visitors to Experience.

## Privacy

Nothing a visitor types is stored or logged on the server. The conversation lives in the visitor's browser tab (`sessionStorage`), so it survives a reload and ends when the tab closes. A question asked in the hero's window travels to the chat page the same way, under `twin-ask`, never in the address, so it can't end up in request logs.

## Testing

Run `pnpm chat:test:offline` for request limits, saved conversations, actions and stream handling. CI runs these without a provider key. The bilingual live suite checks for nonempty replies, finish events, expected actions and guidance. It reads the local homepage to check whether the form is present. It never submits the form.

`scripts/chat/test-set.json` holds individual cases in English and Chinese. [Multi-turn tests](../scripts/chat/conversations.mjs) send actual replies through the same history builder as the browser. They repeat suggestions across the 12-message boundary, switch projects, ask the same follow-up and return to WeChat after a decline. With the dev server running and `CHAT_ENABLED=true`:

```bash
pnpm chat:test
```

Each turn is a real DeepSeek call, so a run costs a little. Run it after any change to the instructions or the content, and before turning the chat on in production.

Run it against the dev server. The live site's rate limit allows 20 requests a minute per IP, and the set sends more than that, so a full run there gets `429` answers. To check the live site, send a few questions one at a time.

## Limits

- The firewall rate limit is a Vercel setting, not code: one rule on `/api/` that allows 20 requests a minute per IP and answers `429` above that (added in T2b). Visitors who share an IP, as many mobile users in the mainland do, share that budget, so raise it if testers report `429`. T13 settles the final value.
- The prepaid DeepSeek balance caps what the chat can cost.
