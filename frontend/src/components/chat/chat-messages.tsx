import { useEffect, useRef } from "react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import type { Message } from "./types";

type ChatMessagesProps = {
  messages: Message[];
  hasActiveConversation: boolean;
  isLoading: boolean;
  isHydrated: boolean;
};

export function ChatMessages({
  messages,
  hasActiveConversation,
  isLoading,
  isHydrated,
}: ChatMessagesProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  // Automatically scroll as new messages arrive.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "auto",
      block: "end",
    });
  }, [messages]);

  return (
    <section className="min-h-0 flex-1 overflow-y-auto px-4">
      <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col">
        {!isHydrated ? (
          <div
            role="status"
            aria-label="Loading conversation"
            className="flex flex-col gap-8 py-8"
          >
            <div className="flex justify-end">
              <div className="h-11 w-56 animate-pulse rounded-3xl bg-muted sm:w-72" />
            </div>

            <div className="flex flex-col gap-3">
              <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
              <div className="h-4 w-full animate-pulse rounded bg-muted" />
              <div className="h-4 w-5/6 animate-pulse rounded bg-muted" />
            </div>

            <div className="flex justify-end">
              <div className="h-11 w-44 animate-pulse rounded-3xl bg-muted sm:w-60" />
            </div>

            <div className="flex flex-col gap-3">
              <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
              <div className="h-4 w-4/5 animate-pulse rounded bg-muted" />
            </div>
          </div>
        ) : !hasActiveConversation || messages.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center pb-20">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Ask anything about Aditya.
            </h2>

            <p className="mt-3 text-center text-sm text-muted-foreground">
              His experience, skills, projects and professional background.
            </p>
          </div>
        ) : (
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
                    <p className="whitespace-pre-wrap">{message.content}</p>
                  ) : (
                    <>
                      {!message.content && isLoading && (
                        <div
                          role="status"
                          aria-label="Assistant is thinking"
                          className="flex items-center gap-2 py-2 text-muted-foreground"
                        >
                          <span
                            className="flex items-center gap-1"
                            aria-hidden="true"
                          >
                            <span className="typing-dot size-1.5 rounded-full bg-muted-foreground" />
                            <span className="typing-dot size-1.5 rounded-full bg-muted-foreground [animation-delay:150ms]" />
                            <span className="typing-dot size-1.5 rounded-full bg-muted-foreground [animation-delay:300ms]" />
                          </span>
                          <span className="text-xs">Thinking</span>
                        </div>
                      )}

                      {message.content && (
                        <div className="markdown-content">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {message.content}
                          </ReactMarkdown>
                        </div>
                      )}
                    </>
                  )}

                  {message.error && (
                    <p className="mt-3 text-sm text-red-400">{message.error}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </section>
  );
}
