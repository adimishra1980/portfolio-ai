import type { ChatTurn } from "@/lib/chat";

import type { Conversation, Message, StoredState } from "./types";

export const STORAGE_KEY = "portfolio-ai:chat:v1";
export const MAX_CONVERSATIONS = 20;
export const MAX_MESSAGES_PER_CONVERSATION = 80;
const MAX_CONTEXT_CHARS = 12000;
const MAX_HISTORY_TURNS = 20;

export function createTitle(message: string): string {
  const title = message.replace(/\s+/g, " ").trim();

  return title.length > 42
    ? `${title.slice(0, 42).trimEnd()}…`
    : title;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseStoredMessage(value: unknown): Message | null {
  if (!isRecord(value)) return null;

  if (
    typeof value.id !== "string" ||
    (value.role !== "user" && value.role !== "assistant") ||
    typeof value.content !== "string"
  ) {
    return null;
  }

  return {
    id: value.id,
    role: value.role,
    content: value.content,
    ...(typeof value.error === "string" ? { error: value.error } : {}),
  };
}

function parseStoredConversation(value: unknown): Conversation | null {
  if (!isRecord(value)) return null;

  if (
    typeof value.id !== "string" ||
    typeof value.title !== "string" ||
    typeof value.createdAt !== "number" ||
    typeof value.updatedAt !== "number" ||
    !Array.isArray(value.messages)
  ) {
    return null;
  }

  const messages = value.messages
    .map(parseStoredMessage)
    .filter((message): message is Message => message !== null);

  return {
    id: value.id,
    title: value.title,
    messages: messages.slice(-MAX_MESSAGES_PER_CONVERSATION),
    createdAt: value.createdAt,
    updatedAt: value.updatedAt,
  };
}

/**
 * Loads and validates saved conversations from localStorage.
 */
export function loadStoredConversations(): {
  conversations: Conversation[];
  activeConversationId: string | null;
} {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    return { conversations: [], activeConversationId: null };
  }

  const parsed: unknown = JSON.parse(stored);
  if (!isRecord(parsed) || !Array.isArray(parsed.conversations)) {
    return { conversations: [], activeConversationId: null };
  }

  const conversations = parsed.conversations
    .map(parseStoredConversation)
    .filter(
      (conversation): conversation is Conversation => conversation !== null,
    )
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, MAX_CONVERSATIONS);

  const storedActiveId =
    typeof parsed.activeConversationId === "string"
      ? parsed.activeConversationId
      : null;

  const activeConversationId = conversations.some(
    (conversation) => conversation.id === storedActiveId,
  )
    ? storedActiveId
    : null;

  return { conversations, activeConversationId };
}

/**
 * Persists the most recent conversations and active selection to localStorage.
 */
export function saveStoredConversations(
  conversations: Conversation[],
  activeConversationId: string | null,
): void {
  const storedState: StoredState = {
    version: 1,
    conversations: conversations
      .slice()
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .slice(0, MAX_CONVERSATIONS),
    activeConversationId,
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(storedState));
}

/**
 * Builds a contiguous suffix of recent valid turns that fits within the context budget.
 */
export function buildHistory(
  messages: Message[],
  currentMessage: string,
): ChatTurn[] {
  const availableChars = MAX_CONTEXT_CHARS - currentMessage.length;
  const history: ChatTurn[] = [];
  let usedChars = 0;

  for (let i = messages.length - 1; i >= 0 && history.length < MAX_HISTORY_TURNS; i--) {
    const message = messages[i];

    if (!message.content.trim() || message.error) {
      continue;
    }

    if (usedChars + message.content.length > availableChars) {
      break;
    }

    history.unshift({
      role: message.role,
      content: message.content,
    });

    usedChars += message.content.length;
  }

  return history;
}
