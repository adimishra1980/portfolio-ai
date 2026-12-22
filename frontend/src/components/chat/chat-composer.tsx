import {
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";

import { ArrowUp, Square } from "lucide-react";

import { SuggestedQuestions } from "./suggested-questions";

type ChatComposerProps = {
  isLoading: boolean;
  isHydrated: boolean;
  showSuggestions: boolean;
  onSendMessage: (message: string) => Promise<boolean>;
  onStopGeneration: () => void;
};

export function ChatComposer({
  isLoading,
  isHydrated,
  showSuggestions,
  onSendMessage,
  onStopGeneration,
}: ChatComposerProps) {
  const [input, setInput] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  async function submitCurrentInput() {
    const sent = await onSendMessage(input);
    if (!sent) return;

    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "48px";
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitCurrentInput();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      void submitCurrentInput();
    }
  }

  function handleInputChange(event: ChangeEvent<HTMLTextAreaElement>) {
    setInput(event.target.value);
    event.target.style.height = "48px";
    event.target.style.height = `${Math.min(event.target.scrollHeight, 160)}px`;
  }

  return (
    <footer className="shrink-0 px-4 pb-4 pt-3">
      <div className="mx-auto max-w-3xl">
        <form
          onSubmit={handleSubmit}
          className="flex items-end gap-3 rounded-3xl border border-border py-1.5 pl-5 pr-2 transition focus-within:border-primary"
          style={{ backgroundColor: "var(--composer)" }}
        >
          <textarea
            ref={textareaRef}
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder="Ask about Aditya"
            aria-label="Your question"
            rows={1}
            maxLength={4000}
            disabled={!isHydrated}
            className="max-h-40 min-h-12 flex-1 resize-none bg-transparent py-3.5 text-sm leading-5 outline-none placeholder:text-muted-foreground"
          />

          {isLoading ? (
            <button
              type="button"
              onClick={onStopGeneration}
              aria-label="Stop generating"
              className="mb-1.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground hover:opacity-80"
            >
              <Square size={14} fill="currentColor" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!input.trim() || !isHydrated}
              aria-label="Send message"
              className="mb-1.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground hover:opacity-80 disabled:opacity-30"
            >
              <ArrowUp size={19} />
            </button>
          )}
        </form>

        {showSuggestions && (
          <SuggestedQuestions
            disabled={isLoading || !isHydrated}
            onSelect={(question) => void onSendMessage(question)}
          />
        )}

        <p className="mt-3 text-center text-[11px] text-muted-foreground">
          AI can make mistakes. Verify important information.
        </p>
      </div>
    </footer>
  );
}