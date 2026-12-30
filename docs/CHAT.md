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
- `messages` is the conversation so far, oldest first, ending with the visitor's new question. The browser and server use the same [history window](../lib/chat/shared.ts). Within the last 12 messages they keep adjacent question and answer pairs plus the new question, at most five pairs and one question. Only text parts and previous assistant decisions go to the model.
- The optional `context` carries a snapshot such as `{ "language": "zh", "topic": "project", "intent": "gallery", "projectId": "starlink" }`. The server checks the language and topic, accepts only an optional intent that belongs to that topic and resolves project IDs against the public action catalog. It ignores unknown fields and invalid references. The model sees a short hint next to the latest question. The hint stays out of the transcript.
- A question can be up to 500 characters, and the whole body up to 64,000 UTF-8 bytes.

**Response:** a stream in the AI SDK's UI message stream protocol (server-sent events, with the header `x-vercel-ai-ui-message-stream: v1`). The reply arrives as `text-delta` parts. The final `finish` part carries `messageMetadata: { "declined": true }` when the twin declined an off-topic question, and the page shows that reply in grey.

On a normal finish, the optional `messageMetadata.action` selects one group of up to three buttons. The optional `messageMetadata.guidance` is a display-only invitation. The UI renders it once alongside an available action. It survives a tab reload and stays out of the text and subsequent chat requests. The browser includes previous assistant replies' optional `metadata.action` and `metadata.declined` in later requests. The server ignores metadata on user messages. Existing conversations without metadata still work.

The optional `messageMetadata.context` on a normal finish supplies the next snapshot. A decline leaves the previous snapshot unchanged. A failed, disconnected or stopped stream cannot advance it. Partial text remains visible in the tab and stays out of subsequent model requests.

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

[Request preparation](../lib/chat/prepare.ts) builds a prompt from the full public profile, the current question and recent exchanges. Stable identity, answer rules, boundaries, profile and site capabilities precede the language and destination for this turn. The [DeepSeek adapter](../lib/chat/deepseek.ts) makes one generation call and streams text. An incomplete generation fails before the [response stream](../lib/chat/respond.ts) publishes a decision.

The model can start an answer with a marker such as `[action:project:starlink]` or `[action:contact]`. The [stream filter](../lib/chat/markers.ts) removes markers even when they span chunks. A leading ID from the [action catalog](../lib/chat/actions.ts) proposes a destination. On the next turn, the server restores valid action and decline markers in the model's conversation history so earlier replies demonstrate the same format. No extra model call is needed.

The [intent resolver](../lib/chat/intent.ts) recognizes localized suggestions, standalone commands, named variants of Start date and direct questions about form fields or attachments. The [policy](../lib/chat/policy.ts) resolves one decision with a subject and an optional action. The subject updates memory. The action selects buttons and a localized invitation. Declines and standalone copyable URLs suppress buttons. Otherwise an available application choice wins over a missing or conflicting model marker. Contextual requests, such as asking for screenshots of the last project, use the validated proposal.

Replies with actions stream immediately. For plain replies, the filter streams the opening sentence and checks the ending before sending the rest. If the last sentence points to a missing button, the filter can drop that invitation. It never infers a destination from the answer text.

A web URL in prose can coexist with an unrelated action. The [link renderer](../lib/chat/reply-links.ts) keeps matching destinations from becoming duplicate clickable links. [Button guidance](../lib/chat/action-guidance.ts) comes from the resolved destination and bilingual messages. The [language resolver](../lib/chat/language.ts) supplies the same language to the model and the invitation. Explicit reply instructions take priority. The resolver examines the remaining prose after setting aside [public project and technology names](../lib/chat/vocabulary.ts). A bare name falls back to the saved language, then earlier user turns when there is no snapshot, then the page locale. The chat page resolves the ID again using the current language and public profile. The [site guidance](../lib/chat/site-guidance.ts) describes the available actions to the model. Nothing opens until the visitor chooses a button.

- General contact, start dates, interview requests, job offers and interest in talking further share one contact group. It offers published email and WeChat channels followed by the homepage Contact section. Email leads on the English page and WeChat on the Chinese page. The invitation covers the group, falling back to section guidance when no direct channel is published. A simple question about being open to work needs no action.
- A request for a specific channel or the Contact section gets one action, even during a hiring conversation. WeChat opens the QR dialog with Copy ID. Email and website messages lead to the same `#write` form as the homepage. The form accepts a name, email and message. The chat cannot forward a message. Attachments and explicit mail app requests use `mailto:`, which also covers sites without the form.
- Project overviews offer a case study, live site and repository where available. Specific requests go directly to the gallery, website or repository. Screenshot descriptions come from the featured project's images. Asking to try the twin keeps the visitor in chat.
- Selected work lists featured projects. Requests for all projects also offer the GitHub repository list. Until the résumé PDF is available, the twin points visitors to Experience.

## Saved conversations

The [session context](../lib/chat/context.ts) tracks a topic, optional intent, language and at most one public project ID. Topic describes the conversation and intent describes the immediate goal. Both start dates and interviews can show contact options, with distinct intents under `hiring`. An interview over WeChat keeps the interview intent and shows the WeChat action. Opening chat from a case study sets the current project once. A newly named project takes priority over that page and earlier exchanges. A validated project destination, an unambiguous published project URL on its own or a single named project in a plain question can update the reference. For example, copying the CodeArmour source URL after discussing Starlink switches the project without adding a duplicate button. URLs embedded in prose never select a project. Moving to another topic keeps the last project available for an explicit question about it. A project list or comparison clears the single reference. The twin asks for clarification when a follow-up could refer to several projects.

[Tab storage](../lib/chat/session.ts) writes a version 1 envelope with one optional context snapshot and up to 40 messages, display guidance and timing. It reads legacy arrays and skips unsupported parts while preserving readable text. A tab with a newer version opens an empty chat and leaves that saved data untouched. No new visitor profile or cross-tab memory is created.

Reset chat in the header opens a confirmation dialog. Confirming clears this tab’s conversation, draft, timing and context and returns focus to the input. Cancel or Escape keeps them. Stop a streaming answer before resetting.

## Privacy

Nothing a visitor types is stored or logged on the server. The conversation lives in the visitor's browser tab (`sessionStorage`), so it survives a reload and ends when the tab closes. A question asked in the hero's window travels to the chat page the same way, under `twin-ask`, never in the address, so it can't end up in request logs.

## Testing

The [T45 evaluation](archive/T45.md) compares the two session implementations. The [T44 evaluation](archive/T44.md) records the comparison with the T43 checkpoint and the retired prototypes.

Run `pnpm chat:test:offline` for request limits, saved conversations, actions and stream handling. CI runs these without a provider key. The bilingual live suite checks for nonempty replies, finish events, expected actions and guidance. It reads the local homepage to check whether the form is present. It never submits the form.

`scripts/chat/test-set.json` holds individual cases in English and Chinese. [Multi-turn tests](../scripts/chat/conversations.mjs) send actual replies through the same history builder as the browser. They pass the returned context into the next turn, repeat suggestions across the 12-message boundary, switch case studies and languages, clarify comparisons, refer back to an earlier project and return to WeChat after a decline. Hiring and form conversations switch between contact options, specific channels, attachments, page navigation and ordinary facts. The Phase 2 conversations also cover copyable links followed by gallery questions, mixed-language stacks, explicit language switches and different intents with the same buttons. Offline stream tests inject model output to check interrupted replies, split markers and competing decisions. With the dev server running and `CHAT_ENABLED=true`:

```bash
pnpm chat:test
```

Each turn is a real DeepSeek call, so a run costs a little. Run it after any change to the instructions or the content, and before turning the chat on in production.

Run it against the dev server. The live site's rate limit allows 20 requests a minute per IP, and the set sends more than that, so a full run there gets `429` answers. To check the live site, send a few questions one at a time.

## Limits

- The firewall rate limit is a Vercel setting, not code: one rule on `/api/` that allows 20 requests a minute per IP and answers `429` above that (added in T2b). Visitors who share an IP, as many mobile users in the mainland do, share that budget, so raise it if testers report `429`. T13 settles the final value.
- The prepaid DeepSeek balance caps what the chat can cost.
