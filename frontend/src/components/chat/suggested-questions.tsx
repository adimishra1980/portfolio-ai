import { Sparkles } from "lucide-react";

const SUGGESTED_QUESTIONS = [
  "What did Aditya build during his internship at 3BSolutions?",
  "Walk me through his Learning Management System (LMS) project.",
  "How does his browser-based AI Editor IDE work?",
  "What are Aditya's core full-stack and AI/LLM skills?",
  "Tell me about his B.Tech education and graduation timeline.",
] as const;

type SuggestedQuestionsProps = {
  disabled: boolean;
  onSelect: (question: string) => void;
};

export function SuggestedQuestions({
  disabled,
  onSelect,
}: SuggestedQuestionsProps) {
  return (
    <div className="mb-3">
      <div className="mb-2 flex items-center gap-1.5 px-1 text-xs text-muted-foreground">
        <Sparkles size={13} />
        <span>Suggested questions</span>
      </div>

      <div className="flex flex-wrap gap-2">
        {SUGGESTED_QUESTIONS.map((question) => (
          <button
            key={question}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(question)}
            className="rounded-full border border-border px-3.5 py-1.5 text-left text-xs text-muted-foreground transition hover:border-[#666] hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
            style={{ backgroundColor: "var(--composer)" }}
          >
            {question}
          </button>
        ))}
      </div>
    </div>
  );
}
