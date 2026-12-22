import {
  Download,
  MessageSquare,
  Plus,
  Trash2,
} from "lucide-react";

import type { Conversation } from "./types";

type ChatSidebarProps = {
  isOpen: boolean;
  isHydrated: boolean;
  conversations: Conversation[];
  activeConversationId: string | null;
  onClose: () => void;
  onNewChat: () => void;
  onSelectConversation: (conversationId: string) => void;
  onDeleteConversation: (conversationId: string) => void;
};

export function ChatSidebar({
  isOpen,
  isHydrated,
  conversations,
  activeConversationId,
  onClose,
  onNewChat,
  onSelectConversation,
  onDeleteConversation,
}: ChatSidebarProps) {
  return (
    <>
      {/* Mobile sidebar backdrop */}
      {isOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={onClose}
          className="fixed inset-0 z-30 bg-black/60 md:hidden"
        />
      )}

      <aside
        className={`
          ${isOpen ? "fixed inset-y-0 left-0 z-40 flex w-72" : "hidden"}
          shrink-0 flex-col border-r border-border p-3
          md:relative md:inset-auto md:z-auto md:flex md:w-64
        `}
        style={{ backgroundColor: "var(--sidebar)" }}
      >
        <div className="mb-6 flex items-center justify-between px-2 py-2">
          <span className="text-sm font-semibold">Portfolio AI</span>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-muted-foreground hover:bg-muted md:hidden"
            aria-label="Close sidebar"
          >
            ×
          </button>
        </div>

        {/* New conversation */}
        <button
          type="button"
          onClick={onNewChat}
          className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition hover:bg-muted"
        >
          <Plus size={18} />
          New chat
        </button>

        {/* Resume download */}
        <a
          href="/Aditya_Mishra_Resume.pdf"
          download="Aditya_Mishra_Resume.pdf"
          className="mt-1 flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition hover:bg-muted"
        >
          <Download size={18} />
          Download resume
        </a>

        {/* Conversation history */}
        <div className="mt-8 flex min-h-0 flex-1 flex-col">
          <p className="mb-3 px-3 text-xs font-semibold text-muted-foreground">
            Your chats
          </p>

          {!isHydrated ? (
            <div className="space-y-2 px-2" aria-label="Loading history">
              <div className="h-9 animate-pulse rounded-lg bg-muted" />
              <div className="h-9 animate-pulse rounded-lg bg-muted opacity-75" />
              <div className="h-9 animate-pulse rounded-lg bg-muted opacity-50" />
            </div>
          ) : conversations.length === 0 ? (
            <p className="px-3 text-xs text-muted-foreground">
              No conversations yet.
            </p>
          ) : (
            <div className="flex-1 space-y-1 overflow-y-auto">
              {conversations.map((conversation) => (
                <div
                  key={conversation.id}
                  className={`
                    group flex items-center gap-1 rounded-lg transition
                    ${
                      conversation.id === activeConversationId
                        ? "bg-muted"
                        : "hover:bg-muted"
                    }
                  `}
                >
                  <button
                    type="button"
                    onClick={() => onSelectConversation(conversation.id)}
                    className="flex min-w-0 flex-1 items-center gap-2 px-3 py-2.5 text-left text-sm"
                  >
                    <MessageSquare
                      size={15}
                      className="shrink-0 text-muted-foreground"
                    />
                    <span className="truncate">{conversation.title}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteConversation(conversation.id)}
                    title="Delete conversation"
                    aria-label={`Delete ${conversation.title}`}
                    className="mr-1 shrink-0 rounded-md p-2 text-muted-foreground opacity-0 transition hover:bg-[#424242] hover:text-foreground group-hover:opacity-100 focus:opacity-100"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
