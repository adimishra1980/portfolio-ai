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
    const value = event.target.value;
    setInput(value);

    event.target.style.height = "48px";
    event.target.style.height = `${Math.min(event.target.scrollHeight, 160)}px`;
  }

  return (
    <footer className="shrink-0 bg-background px-4 pb-5 pt-3">
      <div className="mx-auto max-w-3xl">
        {showSuggestions && (
          <SuggestedQuestions
            disabled={isLoading || !isHydrated}
            onSelect={(question) => {
              void onSendMessage(question);
            }}
          />
        )}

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
            disabled={!isHydrated}
            className="max-h-40 min-h-12 flex-1 resize-none overflow-y-auto bg-transparent py-3 text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />

          {isLoading ? (
            <button
              type="button"
              onClick={onStopGeneration}
              title="Stop generating"
              aria-label="Stop generating"
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-foreground text-background transition hover:opacity-80"
            >
              <Square size={14} fill="currentColor" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!input.trim() || !isHydrated}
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
  );
}
