"use client";

import { useState } from "react";

import { PanelLeft } from "lucide-react";

import { ChatComposer } from "./chat-composer";
import { ChatMessages } from "./chat-messages";
import { ChatSidebar } from "./chat-sidebar";
import { useChat } from "./use-chat";
import { WelcomeScreen } from "./welcome-screen";

// Add your own URLs. Links left empty stay hidden.
const PROFILE_LINKS = [
  { label: "GitHub", href: "" },
  { label: "LinkedIn", href: "" },
  { label: "Email", href: "" }, // e.g. mailto:you@example.com
];

export function ChatInterface() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const {
    conversations,
    activeConversation,
    activeConversationId,
    messages,
    isLoading,
    isHydrated,
    newChat,
    selectConversation,
    deleteConversation,
    sendMessage,
    stopGeneration,
  } = useChat();

  const isEmpty = isHydrated && messages.length === 0;

  function handleNewChat() {
    newChat();
    setIsSidebarOpen(false);
  }

  function handleSelectConversation(conversationId: string) {
    selectConversation(conversationId);
    setIsSidebarOpen(false);
  }

  return (
    <div className="flex h-dvh overflow-hidden bg-background text-foreground">
      <ChatSidebar
        isOpen={isSidebarOpen}
        isHydrated={isHydrated}
        conversations={conversations}
        activeConversationId={activeConversationId}
        onClose={() => setIsSidebarOpen(false)}
        onNewChat={handleNewChat}
        onSelectConversation={handleSelectConversation}
        onDeleteConversation={deleteConversation}
      />

      <main className="flex min-w-0 flex-1 flex-col bg-background">
        <header className="flex h-14 shrink-0 items-center gap-3 px-4 sm:px-5">
          <button
            type="button"
            onClick={() => setIsSidebarOpen(true)}
            aria-label="Open sidebar"
            className="rounded-lg p-2 text-muted-foreground hover:bg-muted md:hidden"
          >
            <PanelLeft size={19} />
          </button>

          <h1 className="text-sm font-semibold md:sr-only">Portfolio AI</h1>

          <nav className="ml-auto flex gap-4 text-sm text-muted-foreground">
            {PROFILE_LINKS.filter((link) => link.href).map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="hover:text-primary"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </header>

        <div className={`flex min-h-0 flex-1 flex-col ${isEmpty ? "overflow-y-auto" : ""}`}>
          <div className={isEmpty ? "my-auto w-full py-6" : "flex min-h-0 flex-1 flex-col"}>
            {isEmpty ? (
              <WelcomeScreen />
            ) : (
              <ChatMessages
                messages={messages}
                hasActiveConversation={Boolean(activeConversation)}
                isLoading={isLoading}
                isHydrated={isHydrated}
              />
            )}

            <ChatComposer
              key={activeConversationId ?? "new"}
              isLoading={isLoading}
              isHydrated={isHydrated}
              showSuggestions={isEmpty}
              onSendMessage={sendMessage}
              onStopGeneration={stopGeneration}
            />
          </div>
        </div>
      </main>
    </div>
  );
}