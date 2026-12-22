"use client";

import { useState } from "react";

import { PanelLeft } from "lucide-react";

import { ChatComposer } from "./chat-composer";
import { ChatMessages } from "./chat-messages";
import { ChatSidebar } from "./chat-sidebar";
import { useChat } from "./use-chat";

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
        <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border px-4 sm:px-5">
          <button
            type="button"
            onClick={() => setIsSidebarOpen(true)}
            aria-label="Open sidebar"
            className="rounded-lg p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground md:hidden"
          >
            <PanelLeft size={19} />
          </button>

          <h1 className="text-sm font-semibold">Portfolio AI</h1>
        </header>

        <ChatMessages
          messages={messages}
          hasActiveConversation={Boolean(activeConversation)}
          isLoading={isLoading}
          isHydrated={isHydrated}
        />

        <ChatComposer
          key={activeConversationId ?? "new"}
          isLoading={isLoading}
          isHydrated={isHydrated}
          showSuggestions={isHydrated && messages.length === 0}
          onSendMessage={sendMessage}
          onStopGeneration={stopGeneration}
        />
      </main>
    </div>
  );
}
