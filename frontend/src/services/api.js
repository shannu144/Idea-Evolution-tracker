import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor to attach token automatically
client.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const api = {
  // Auth
  register: async (signupData) => {
    const response = await client.post('/auth/register', signupData);
    return response.data;
  },
  login: async (loginData) => {
    const response = await client.post('/auth/login', loginData);
    return response.data;
  },
  logout: async () => {
    await client.post('/auth/logout');
    localStorage.removeItem('token');
  },
  getMe: async () => {
    const response = await client.get('/auth/me');
    return response.data;
  },

  // Users
  getUsers: async () => {
    const response = await client.get('/users');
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
  updateIdea: async (id, ideaDTO) => {
    const response = await client.put(`/ideas/${id}`, ideaDTO);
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
  restoreVersion: async (ideaId, versionNumber) => {
    const response = await client.post(`/ideas/${ideaId}/versions/${versionNumber}/restore`);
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

  // Tasks (Kanban)
  getTasks: async (ideaId) => {
    const response = await client.get(`/ideas/${ideaId}/tasks`);
    return response.data;
  },
  createTask: async (ideaId, taskData) => {
    const response = await client.post(`/ideas/${ideaId}/tasks`, taskData);
    return response.data;
  },
  updateTask: async (taskId, taskData) => {
    const response = await client.put(`/tasks/${taskId}`, taskData);
    return response.data;
  },
  updateTaskStatus: async (taskId, status) => {
    const response = await client.patch(`/tasks/${taskId}/status`, null, { params: { status } });
    return response.data;
  },
  deleteTask: async (taskId) => {
    const response = await client.delete(`/tasks/${taskId}`);
    return response.data;
  },

  // Milestones (Roadmap)
  getMilestones: async (ideaId) => {
    const response = await client.get(`/ideas/${ideaId}/milestones`);
    return response.data;
  },
  createMilestone: async (ideaId, milestoneData) => {
    const response = await client.post(`/ideas/${ideaId}/milestones`, milestoneData);
    return response.data;
  },
  updateMilestone: async (milestoneId, milestoneData) => {
    const response = await client.put(`/milestones/${milestoneId}`, milestoneData);
    return response.data;
  },
  deleteMilestone: async (milestoneId) => {
    const response = await client.delete(`/milestones/${milestoneId}`);
    return response.data;
  },

  // Notifications
  getNotifications: async (userId) => {
    const response = await client.get(`/notifications/user/${userId}`);
    return response.data;
  },
  getUnreadNotifications: async (userId) => {
    const response = await client.get(`/notifications/user/${userId}/unread`);
    return response.data;
  },
  markNotificationRead: async (id) => {
    await client.post(`/notifications/${id}/read`);
  },
  markAllNotificationsRead: async (userId) => {
    await client.post(`/notifications/user/${userId}/read-all`);
  },

  // Activity Feed
  getGlobalActivities: async () => {
    const response = await client.get('/activities');
    return response.data;
  },
  getIdeaActivities: async (ideaId) => {
    const response = await client.get(`/activities/idea/${ideaId}`);
    return response.data;
  },

  // Recycle Bin
  getRecycleBin: async (params) => {
    const response = await client.get('/ideas/recycle-bin', { params });
    return response.data;
  },
  restoreFromRecycleBin: async (id) => {
    const response = await client.post(`/ideas/${id}/recycle-bin/restore`);
    return response.data;
  },
  purgeIdea: async (id) => {
    const response = await client.delete(`/ideas/${id}/recycle-bin/purge`);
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
