export function readReply(body) {
  let text = "";
  let declined = null;
  let action;
  let guidance;
  let context;
  let error = null;
  for (const line of body.split(/\r?\n/)) {
    if (!line.startsWith("data: ") || line === "data: [DONE]") continue;
    const part = JSON.parse(line.slice(6));
    if (part.type === "text-delta") text += part.delta;
    if (part.type === "finish") {
      if (part.finishReason && part.finishReason !== "stop")
        error = `unexpected finish: ${part.finishReason}`;
      declined = !!part.messageMetadata?.declined;
      action = part.messageMetadata?.action;
      guidance = part.messageMetadata?.guidance;
      context = part.messageMetadata?.context;
    }
    if (part.type === "error") error = part.errorText || "stream error";
    if (part.type === "abort") error = "stream aborted";
  }
  if (declined === null) error ??= "missing finish event";
  if (!text.trim()) error ??= "empty reply";
  return {
    text,
    declined,
    error,
    action,
    ...(guidance && { guidance }),
    ...(context && { context }),
  };
}
