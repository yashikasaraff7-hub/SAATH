import api from './api';

export const moodService = {
  createMood: async (payload) => {
    const { data } = await api.post('/moods', payload);
    return data;
  },
  getMoods: async (params = {}) => {
    const { data } = await api.get('/moods', { params });
    return data;
  },
  getAnalytics: async () => {
    const { data } = await api.get('/moods/analytics');
    return data;
  },
  updateMood: async (id, payload) => {
    const { data } = await api.put(`/moods/${id}`, payload);
    return data;
  },
  deleteMood: async (id) => {
    const { data } = await api.delete(`/moods/${id}`);
    return data;
  },
};
