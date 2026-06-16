import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const api = {
  // Users
  getUsers: async () => {
    const response = await client.get('/users');
    return response.data;
  },
  createUser: async (user) => {
    const response = await client.post('/users', user);
    return response.data;
  },

  // Ideas
  getIdeas: async (params) => {
    const response = await client.get('/ideas', { params });
    return response.data;
  },
  getIdea: async (id) => {
    const response = await client.get(`/ideas/${id}`);
    return response.data;
  },
  createIdea: async (idea) => {
    const response = await client.post('/ideas', idea);
    return response.data;
  },
  updateIdeaMetadata: async (id, params) => {
    const response = await client.put(`/ideas/${id}`, null, { params });
    return response.data;
  },
  deleteIdea: async (id) => {
    const response = await client.delete(`/ideas/${id}`);
    return response.data;
  },
  evolveIdea: async (id, versionData) => {
    const response = await client.post(`/ideas/${id}/versions`, versionData);
    return response.data;
  },
  undoLatestVersion: async (id) => {
    const response = await client.delete(`/ideas/${id}/versions/latest`);
    return response.data;
  },
  toggleBookmark: async (id) => {
    const response = await client.post(`/ideas/${id}/bookmark`);
    return response.data;
  },
  getMostImproved: async () => {
    const response = await client.get('/ideas/improved');
    return response.data;
  },

  // Comments
  addComment: async (ideaId, commentData) => {
    const response = await client.post(`/ideas/${ideaId}/comments`, commentData);
    return response.data;
  },

  // Experiments
  addExperiment: async (versionId, experimentData) => {
    const response = await client.post(`/versions/${versionId}/experiments`, experimentData);
    return response.data;
  },
  updateExperiment: async (id, experimentData) => {
    const response = await client.put(`/experiments/${id}`, experimentData);
    return response.data;
  },
  deleteExperiment: async (id) => {
    const response = await client.delete(`/experiments/${id}`);
    return response.data;
  },

  // Stats
  getStats: async () => {
    const response = await client.get('/stats');
    return response.data;
  },
  getDashboardStats: async () => {
    const response = await client.get('/ideas/stats');
    return response.data;
  },

  // Export CSV Helper
  getExportCSVUrl: () => `${API_BASE_URL}/ideas/export/csv`,
};

export default api;
