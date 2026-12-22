import { useEffect, useRef, useState } from "react";

import { streamChat } from "@/lib/chat";

import {
  buildHistory,
  createTitle,
  loadStoredConversations,
  MAX_CONVERSATIONS,
  MAX_MESSAGES_PER_CONVERSATION,
  saveStoredConversations,
} from "./chat-storage";
import type { Conversation, Message } from "./types";

/**
 * Manages chat conversations, localStorage persistence, and streaming responses.
 */
export function useChat() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<
    string | null
  >(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);
  const streamConversationIdRef = useRef<string | null>(null);

  const activeConversation = conversations.find(
    (conversation) => conversation.id === activeConversationId,
  );
  const messages = activeConversation?.messages ?? [];

  // Restore conversations from localStorage after mount to avoid SSR hydration mismatches.
  useEffect(() => {
    let cancelled = false;

    queueMicrotask(() => {
      if (cancelled) return;

      try {
        const restored = loadStoredConversations();
        setConversations(restored.conversations);
        setActiveConversationId(restored.activeConversationId);
      } catch (error) {
        console.error("Unable to restore chat history:", error);
      } finally {
        setIsHydrated(true);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // Save conversations after updates, debounced to avoid writing on every token.
  useEffect(() => {
    if (!isHydrated) return;

    const persist = () => {
      try {
        saveStoredConversations(conversations, activeConversationId);
      } catch (error) {
        console.error("Unable to save chat history:", error);
      }
    };

    const timeoutId = window.setTimeout(persist, 250);
    window.addEventListener("pagehide", persist);

    return () => {
      window.clearTimeout(timeoutId);
      window.removeEventListener("pagehide", persist);
    };
  }, [conversations, activeConversationId, isHydrated]);

  function stopGeneration() {
    const controller = abortControllerRef.current;
    if (!controller) return;

    controller.abort();
    abortControllerRef.current = null;
    streamConversationIdRef.current = null;
    setIsLoading(false);
  }

  function newChat() {
    stopGeneration();
    setActiveConversationId(null);
  }

  function selectConversation(conversationId: string) {
    if (conversationId === activeConversationId) return;

    stopGeneration();
    setActiveConversationId(conversationId);
  }

  function deleteConversation(conversationId: string) {
    if (streamConversationIdRef.current === conversationId) {
      stopGeneration();
    }

    setConversations((current) =>
      current.filter((conversation) => conversation.id !== conversationId),
    );

    if (activeConversationId === conversationId) {
      setActiveConversationId(null);
    }
  }

  async function sendMessage(rawMessage: string): Promise<boolean> {
    const message = rawMessage.trim();
    if (!message || abortControllerRef.current || !isHydrated) {
      return false;
    }

    const selectedConversation = conversations.find(
      (conversation) => conversation.id === activeConversationId,
    );

    const conversationId = activeConversationId ?? crypto.randomUUID();
    const history = buildHistory(selectedConversation?.messages ?? [], message);
    const now = Date.now();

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

    setConversations((current) => {
      const existing = current.find(
        (conversation) => conversation.id === conversationId,
      );

      const updatedConversation: Conversation = {
        id: conversationId,
        title: existing?.title || createTitle(message),
        messages: [
          ...(existing?.messages ?? []),
          userMessage,
          assistantMessage,
        ].slice(-MAX_MESSAGES_PER_CONVERSATION),
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      };

      return [
        updatedConversation,
        ...current.filter((conversation) => conversation.id !== conversationId),
      ].slice(0, MAX_CONVERSATIONS);
    });

    setActiveConversationId(conversationId);
    setIsLoading(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;
    streamConversationIdRef.current = conversationId;

    try {
      await streamChat({
        message,
        history,
        signal: controller.signal,
        onToken(token) {
          setConversations((current) => {
            const updated = current.map((conversation) => {
              if (conversation.id !== conversationId) {
                return conversation;
              }

              return {
                ...conversation,
                updatedAt: Date.now(),
                messages: conversation.messages.map((item) =>
                  item.id === assistantId
                    ? { ...item, content: item.content + token }
                    : item,
                ),
              };
            });

            return updated.sort((a, b) => b.updatedAt - a.updatedAt);
          });
        },
      });
    } catch (error) {
      if (controller.signal.aborted) return true;

      const errorMessage =
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.";

      setConversations((current) =>
        current.map((conversation) =>
          conversation.id === conversationId
            ? {
                ...conversation,
                messages: conversation.messages.map((item) =>
                  item.id === assistantId
                    ? { ...item, error: errorMessage }
                    : item,
                ),
              }
            : conversation,
        ),
      );
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
        streamConversationIdRef.current = null;
        setIsLoading(false);
      }
    }

    return true;
  }

  return {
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
  };
}
