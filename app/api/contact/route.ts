import { contactConfig } from "@/lib/contact/config";
import { createSender } from "@/lib/contact/send";
import { readBody } from "@/lib/read-body";

const send = createSender();
const respond = (status: number) => new Response(null, { status });

export async function POST(request: Request) {
  const config = contactConfig();
  if (!config) return respond(503);
  const origin = request.headers.get("origin");
  const site = request.headers.get("sec-fetch-site");
  if (
    !origin ||
    (site && site !== "same-origin") ||
    URL.parse(origin)?.host !== request.headers.get("host")
  )
    return respond(403);
  if (
    request.headers.get("content-type")?.split(";")[0].trim() !==
    "application/json"
  )
    return respond(415);
  let input: unknown;
  try {
    const raw = await readBody(request, 12000);
    if (raw === null) return respond(413);
    input = JSON.parse(raw);
  } catch {
    return respond(400);
  }
  return respond(await send(input, config));
}
