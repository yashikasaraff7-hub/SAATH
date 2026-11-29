import api from './api';

export const journalService = {
  createJournal: async (payload) => {
    const { data } = await api.post('/journals', payload);
    return data;
  },
  getJournals: async (params = {}) => {
    const { data } = await api.get('/journals', { params });
    return data;
  },
  getJournalById: async (id) => {
    const { data } = await api.get(`/journals/${id}`);
    return data;
  },
  updateJournal: async (id, payload) => {
    const { data } = await api.put(`/journals/${id}`, payload);
    return data;
  },
  deleteJournal: async (id) => {
    const { data } = await api.delete(`/journals/${id}`);
    return data;
  },
};
