import api from './api';

export const communityService = {
  getPosts: async (params = {}) => {
    const { data } = await api.get('/community/posts', { params });
    return data;
  },
  createPost: async (payload) => {
    const { data } = await api.post('/community/posts', payload);
    return data;
  },
  reactToPost: async (postId, reactionType) => {
    const { data } = await api.post(`/community/posts/${postId}/react`, { reactionType });
    return data;
  },
  reportPost: async (postId) => {
    const { data } = await api.post(`/community/posts/${postId}/report`);
    return data;
  },
  deletePost: async (postId) => {
    const { data } = await api.delete(`/community/posts/${postId}`);
    return data;
  },
};
