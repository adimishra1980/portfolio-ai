import { createParser } from "eventsource-parser";

export type ChatRole = "user" | "assistant";

export type ChatTurn = {
  role: ChatRole;
  content: string;
};

type StreamChatOptions = {
  message: string;
  history: ChatTurn[];
  signal: AbortSignal;
  onToken: (content: string) => void;
};

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000"
).replace(/\/$/, "");

type ApiErrorBody = {
  detail?: string | { msg?: string }[];
};

export async function streamChat({
  message,
  history,
  signal,
  onToken,
}: StreamChatOptions): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message,
      history,
    }),
    signal,
  });

  if (!response.ok) {
    let errorMessage = `Request failed with status ${response.status}`;

    try {
      const body = (await response.json()) as ApiErrorBody;

      if (typeof body.detail === "string") {
        errorMessage = body.detail;
      } else if (Array.isArray(body.detail)) {
        errorMessage =
          body.detail
            .map((item) => item.msg)
            .filter(Boolean)
            .join(", ") || errorMessage;
      }
    } catch {
      // Keep the default HTTP error message.
    }

    throw new Error(errorMessage);
  }

  if (!response.headers.get("content-type")?.includes("text/event-stream")) {
    throw new Error("The backend did not return a streaming response.");
  }

  if (!response.body) {
    throw new Error("Response stream is unavailable.");
  }

  let streamError: string | null = null;

  const parser = createParser({
    onEvent(event) {
      const payload: unknown = JSON.parse(event.data);

      if (!payload || typeof payload !== "object") {
        return;
      }

      const data = payload as Record<string, unknown>;

      if (event.event === "token") {
        if (typeof data.content === "string") {
          onToken(data.content);
        }
      }

      if (event.event === "error") {
        streamError =
          typeof data.message === "string"
            ? data.message
            : "The AI service encountered an error.";
      }
    },
  });

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) {
        break;
      }

      parser.feed(decoder.decode(value, { stream: true }));

      if (streamError) {
        throw new Error(streamError);
      }
    }

    // Flush any remaining bytes from the decoder.
    const remaining = decoder.decode();

    if (remaining) {
      parser.feed(remaining);
    }

    if (streamError) {
      throw new Error(streamError);
    }
  } finally {
    reader.releaseLock();
  }
}
