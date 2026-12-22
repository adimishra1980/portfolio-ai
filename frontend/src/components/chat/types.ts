import type { ChatTurn } from "@/lib/chat";

export type Message = ChatTurn & {
  id: string;
  error?: string;
};

export type Conversation = {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
};

export type StoredState = {
  version: 1;
  conversations: Conversation[];
  activeConversationId: string | null;
};
