import api from './api';

export const resourceService = {
  getResources: async (params = {}) => {
    const { data } = await api.get('/resources', { params });
    return data;
  },
  getResourceById: async (id) => {
    const { data } = await api.get(`/resources/${id}`);
    return data;
  },
  toggleBookmark: async (resourceId) => {
    const { data } = await api.post('/resources/bookmark', { resourceId });
    return data;
  },
};
