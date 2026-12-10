export function readReply(body) {
  let text = "";
  let declined = null;
  let error = null;
  for (const line of body.split(/\r?\n/)) {
    if (!line.startsWith("data: ") || line === "data: [DONE]") continue;
    const part = JSON.parse(line.slice(6));
    if (part.type === "text-delta") text += part.delta;
    if (part.type === "finish") declined = !!part.messageMetadata?.declined;
    if (part.type === "error") error = part.errorText || "stream error";
    if (part.type === "abort") error = "stream aborted";
  }
  if (declined === null) error ??= "missing finish event";
  if (!text.trim()) error ??= "empty reply";
  return { text, declined, error };
}
