import api from './api';

export const chatService = {
  sendMessage: async ({ conversationId, message }) => {
    const { data } = await api.post('/chat/message', { conversationId, message });
    return data;
  },
  getHistory: async (conversationId) => {
    const { data } = await api.get('/chat/history', {
      params: conversationId ? { conversationId } : {},
    });
    return data;
  },
  deleteConversation: async (conversationId) => {
    const { data } = await api.delete(`/chat/${conversationId}`);
    return data;
  },
};
