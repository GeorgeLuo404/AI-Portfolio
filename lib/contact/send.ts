import { z } from "zod";

const submission = z.strictObject({
  name: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .regex(/^[^\r\n]+$/),
  email: z.email().max(160),
  message: z.string().trim().min(1).max(1200),
  website: z.literal(""),
  id: z.uuid(),
});

type Config = { key: string; from: string; to: string };

// A backstop for a small portfolio. This is per process, so also rate
// limit at the edge. No addresses or message contents are retained.
export function createSender(deliver: typeof fetch = fetch) {
  let resetAt = 0;
  let attempts = 0;
  return async (input: unknown, config: Config) => {
    const parsed = submission.safeParse(input);
    if (!parsed.success) return 400;
    const { name, email, message, id } = parsed.data;
    const now = Date.now();
    if (now >= resetAt) {
      resetAt = now + 60_000;
      attempts = 0;
    }
    if (attempts >= 5) return 429;
    attempts++;
    try {
      const result = await deliver("https://api.resend.com/emails", {
        method: "POST",
        redirect: "error",
        signal: AbortSignal.timeout(8000),
        headers: {
          Authorization: `Bearer ${config.key}`,
          "Content-Type": "application/json",
          "Idempotency-Key": `contact/${id}`,
        },
        body: JSON.stringify({
          from: config.from,
          to: [config.to],
          reply_to: email,
          subject: "George Luo — Portfolio enquiry",
          text: `${name} <${email}>\n\n${message}`,
        }),
      });
      if (result.status === 429) return 429;
      if (
        result.ok &&
        z.object({ id: z.string().min(1) }).safeParse(await result.json())
          .success
      )
        return 200;
    } catch {
      // Provider errors can include submitted data. Never log or reflect them.
    }
    return 502;
  };
}
