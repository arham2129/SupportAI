import { create } from 'zustand';
import apiClient from '@/lib/api-client';

interface Message {
  id: string;
  conversationId: string;
  role: string;
  content: string;
  confidenceScore?: number | null;
  sourcesUsed?: unknown[] | null;
  createdAt: string;
}

interface Conversation {
  id: string;
  visitorId: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  messages?: Message[];
  _count?: { messages: number };
}

interface ConversationState {
  conversations: Conversation[];
  selectedConversation: Conversation | null;
  messages: Message[];
  isLoading: boolean;
  nextCursor: string | null;

  fetchConversations: (workspaceId: string, status?: string) => Promise<void>;
  fetchConversation: (workspaceId: string, conversationId: string) => Promise<void>;
  updateStatus: (workspaceId: string, conversationId: string, status: string) => Promise<void>;
  addMessage: (message: Message) => void;
  clearSelected: () => void;
}

export const useConversationStore = create<ConversationState>((set, get) => ({
  conversations: [],
  selectedConversation: null,
  messages: [],
  isLoading: false,
  nextCursor: null,

  fetchConversations: async (workspaceId, status) => {
    set({ isLoading: true });
    try {
      const params = status && status !== 'ALL' ? { status } : {};
      const resp = await apiClient.get(`/workspaces/${workspaceId}/conversations`, { params });
      set({
        conversations: resp.data.data,
        nextCursor: resp.data.nextCursor,
        isLoading: false,
      });
    } catch {
      set({ isLoading: false });
    }
  },

  fetchConversation: async (workspaceId, conversationId) => {
    set({ isLoading: true });
    try {
      const resp = await apiClient.get(
        `/workspaces/${workspaceId}/conversations/${conversationId}`
      );
      const conv = resp.data.data;
      set({
        selectedConversation: conv,
        messages: conv.messages || [],
        isLoading: false,
      });
    } catch {
      set({ isLoading: false });
    }
  },

  updateStatus: async (workspaceId, conversationId, status) => {
    await apiClient.patch(`/workspaces/${workspaceId}/conversations/${conversationId}`, { status });
    set((state) => ({
      selectedConversation: state.selectedConversation
        ? { ...state.selectedConversation, status }
        : null,
      conversations: state.conversations.map((c) =>
        c.id === conversationId ? { ...c, status } : c
      ),
    }));
  },

  addMessage: (message) => {
    set((state) => ({ messages: [...state.messages, message] }));
  },

  clearSelected: () => set({ selectedConversation: null, messages: [] }),
}));
