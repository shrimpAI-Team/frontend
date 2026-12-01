import { api } from "../lib/api";

export interface ChatAnalysisAttachment {
  id: string;
  imageUrl: string;
}

export interface ChatMessageItem {
  id: string;
  chatSessionId: string;
  role: "user" | "assistant" | "system";
  content: string;
  createdAt: string;
  analysis?: ChatAnalysisAttachment | null;
}

export interface ChatSessionItem {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messageCount: number;
  lastMessage?: {
    content: string;
    createdAt: string;
    role: string;
  } | null;
  messages?: ChatMessageItem[];
}

export const chatApi = {
  getSessions: async (): Promise<ChatSessionItem[]> => {
    const res = await api.get<ChatSessionItem[]>("/chat/sessions");
    return res.data;
  },

  createSession: async (title?: string): Promise<ChatSessionItem> => {
    const res = await api.post<ChatSessionItem>("/chat/sessions", { title });
    return res.data;
  },

  getSession: async (sessionId: string): Promise<ChatSessionItem> => {
    const res = await api.get<ChatSessionItem>(`/chat/sessions/${sessionId}`);
    return res.data;
  },

  deleteSession: async (sessionId: string): Promise<{ success: boolean; message: string }> => {
    const res = await api.delete<{ success: boolean; message: string }>(`/chat/sessions/${sessionId}`);
    return res.data;
  },

  sendMessage: async (sessionId: string, content: string, analysisId?: string, images: File[] = []): Promise<ChatMessageItem> => {
    let body: FormData | { content: string; analysisId?: string } = { content, analysisId };
    if (images.length) {
      const form = new FormData();
      form.append("content", content);
      if (analysisId) form.append("analysisId", analysisId);
      for (const image of images) form.append("image", image);
      body = form;
    }
    const res = await api.post<ChatMessageItem>(`/chat/sessions/${sessionId}/messages`, body);
    return res.data;
  },
};
