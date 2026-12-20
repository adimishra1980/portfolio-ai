
"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ChangeEvent,
} from "react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { ArrowUp, Plus, Square } from "lucide-react";

import {
  streamChat,
  type ChatTurn,
} from "@/lib/chat";

type Message = ChatTurn & {
  id: string;
  error?: string;
};

export function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Scroll to the latest message as the response streams.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "auto",
      block: "end",
    });
  }, [messages]);

  function newChat() {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;

    setMessages([]);
    setInput("");
    setIsLoading(false);

    if (textareaRef.current) {
      textareaRef.current.style.height = "48px";
    }
  }

  async function sendMessage(rawMessage: string) {
    const message = rawMessage.trim();

    if (!message || isLoading) return;

    const history: ChatTurn[] = messages
      .filter((item) => item.content.trim())
      .slice(-20)
      .map(({ role, content }) => ({
        role,
        content,
      }));

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: message,
    };

    const assistantId = crypto.randomUUID();

    const assistantMessage: Message = {
      id: assistantId,
      role: "assistant",
      content: "",
    };

    setMessages((current) => [
      ...current,
      userMessage,
      assistantMessage,
    ]);

    setInput("");
    setIsLoading(true);

    if (textareaRef.current) {
      textareaRef.current.style.height = "48px";
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      await streamChat({
        message,
        history,
        signal: controller.signal,

        onToken(token) {
          setMessages((current) =>
            current.map((item) =>
              item.id === assistantId
                ? {
                    ...item,
                    content: item.content + token,
                  }
                : item,
            ),
          );
        },
      });
    } catch (error) {
      if (controller.signal.aborted) return;

      setMessages((current) =>
        current.map((item) =>
          item.id === assistantId
            ? {
                ...item,
                error:
                  error instanceof Error
                    ? error.message
                    : "Something went wrong. Please try again.",
              }
            : item,
        ),
      );
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
        setIsLoading(false);
      }
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(input);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      void sendMessage(input);
    }
  }

  function handleInputChange(event: ChangeEvent<HTMLTextAreaElement>) {
    const value = event.target.value;

    setInput(value);

    event.target.style.height = "48px";
    event.target.style.height =
      `${Math.min(event.target.scrollHeight, 160)}px`;
  }

  function stopGeneration() {
    abortControllerRef.current?.abort();
  }

  return (
    <div className="flex h-dvh overflow-hidden bg-background text-foreground">

      {/* Sidebar */}
      <aside
        className="hidden w-64 shrink-0 flex-col border-r border-border p-3 md:flex"
        style={{ backgroundColor: "var(--sidebar)" }}
      >
        <div className="mb-6 px-2 py-2 text-sm font-semibold">
          Portfolio AI
        </div>

        <button
          type="button"
          onClick={newChat}
          className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition hover:bg-muted"
        >
          <Plus size={18} />
          New chat
        </button>
      </aside>

      {/* Main content */}
      <main className="flex min-w-0 flex-1 flex-col bg-background">

        {/* Header */}
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-border px-5">
          <h1 className="text-sm font-semibold">
            Portfolio AI
          </h1>

          <button
            type="button"
            onClick={newChat}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition hover:bg-muted md:hidden"
          >
            <Plus size={17} />
            New chat
          </button>
        </header>

        {/* Conversation */}
        <section className="min-h-0 flex-1 overflow-y-auto px-4">
          <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col">

            {messages.length === 0 ? (
              /* Empty state */
              <div className="flex flex-1 flex-col items-center justify-center pb-20">
                <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                  Ask anything about Aditya.
                </h2>

                <p className="mt-3 text-center text-sm text-muted-foreground">
                  His experience, skills, projects and professional background.
                </p>
              </div>
            ) : (
              /* Messages */
              <div className="flex flex-col gap-8 py-8">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={
                      message.role === "user"
                        ? "flex justify-end"
                        : "flex justify-start"
                    }
                  >
                    <div
                      className={
                        message.role === "user"
                          ? "max-w-[85%] rounded-3xl px-5 py-3 text-sm leading-7 sm:max-w-[75%]"
                          : "w-full min-w-0 text-sm leading-7"
                      }
                      style={
                        message.role === "user"
                          ? { backgroundColor: "var(--user-message)" }
                          : undefined
                      }
                    >
                      {message.role === "user" ? (
                        <p className="whitespace-pre-wrap">
                          {message.content}
                        </p>
                      ) : (
                        <>
                          {!message.content && isLoading && (
                            <p className="py-2 text-muted-foreground">
                              Thinking...
                            </p>
                          )}

                          <div className="markdown-content">
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                              {message.content}
                            </ReactMarkdown>
                          </div>
                        </>
                      )}

                      {message.error && (
                        <p className="mt-3 text-sm text-red-400">
                          {message.error}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div ref={bottomRef} />
          </div>
        </section>

        {/* Message composer */}
        <footer className="shrink-0 bg-background px-4 pb-5 pt-3">
          <div className="mx-auto max-w-3xl">

            <form
              onSubmit={handleSubmit}
              className="flex items-end gap-3 rounded-3xl border border-border px-4 py-3 shadow-sm transition focus-within:border-[#666]"
              style={{ backgroundColor: "var(--composer)" }}
            >
              <textarea
                ref={textareaRef}
                value={input}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                placeholder="Ask anything"
                rows={1}
                maxLength={4000}
                className="max-h-40 min-h-12 flex-1 resize-none overflow-y-auto bg-transparent py-3 text-sm text-foreground outline-none placeholder:text-muted-foreground"
              />

              {isLoading ? (
                <button
                  type="button"
                  onClick={stopGeneration}
                  title="Stop generating"
                  aria-label="Stop generating"
                  className="flex size-9 shrink-0 items-center justify-center rounded-full bg-foreground text-background transition hover:opacity-80"
                >
                  <Square size={14} fill="currentColor" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!input.trim()}
                  title="Send message"
                  aria-label="Send message"
                  className="flex size-9 shrink-0 items-center justify-center rounded-full bg-foreground text-background transition hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <ArrowUp size={19} />
                </button>
              )}
            </form>

            <p className="mt-3 text-center text-[11px] text-muted-foreground">
              AI can make mistakes. Verify important information.
            </p>

          </div>
        </footer>

      </main>
    </div>
  );
}
