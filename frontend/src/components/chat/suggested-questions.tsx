import {
  BookOpen,
  Briefcase,
  Code2,
  GraduationCap,
  Layers,
} from "lucide-react";

const SUGGESTED_QUESTIONS = [
  {
    title: "Internship",
    icon: Briefcase,
    question: "What did Aditya build during his internship at 3BSolutions?",
  },
  {
    title: "LMS project",
    icon: BookOpen,
    question: "Walk me through his Learning Management System (LMS) project.",
  },
  {
    title: "AI Editor IDE",
    icon: Code2,
    question: "How does his browser-based AI Editor IDE work?",
  },
  {
    title: "Skills",
    icon: Layers,
    question: "What are Aditya's core full-stack and AI/LLM skills?",
  },
  {
    title: "Education",
    icon: GraduationCap,
    question: "Tell me about his B.Tech education and graduation timeline.",
  },
];

type SuggestedQuestionsProps = {
  disabled: boolean;
  onSelect: (question: string) => void;
};

export function SuggestedQuestions({
  disabled,
  onSelect,
}: SuggestedQuestionsProps) {
  return (
    <div className="mt-4 grid gap-2 sm:grid-cols-2">
      {SUGGESTED_QUESTIONS.map(({ title, icon: Icon, question }) => (
        <button
          key={title}
          type="button"
          disabled={disabled}
          onClick={() => onSelect(question)}
          className="flex items-start gap-3 rounded-xl border border-border p-3 text-left transition last:sm:col-span-2 hover:border-primary hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-40"
        >
          <Icon size={18} className="mt-0.5 shrink-0 text-primary" />
          <span>
            <span className="block text-sm font-medium">{title}</span>
            <span className="mt-1 block text-xs leading-5 text-muted-foreground">
              {question}
            </span>
          </span>
        </button>
      ))}
    </div>
  );
}
