import axios from 'axios';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('admin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const studentsApi = {
  getAll: () => api.get('/students/'),
  get: (id) => api.get(`/students/${id}`),
  create: (data) => api.post('/students/', data),
  update: (id, data) => api.put(`/students/${id}`, data),
  delete: (id) => api.delete(`/students/${id}`),
  uploadPhoto: (id, file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post(`/students/${id}/photo`, formData);
  },
};

export const teachersApi = {
  getAll: () => api.get('/teachers/'),
  get: (id) => api.get(`/teachers/${id}`),
  create: (data) => api.post('/teachers/', data),
  update: (id, data) => api.put(`/teachers/${id}`, data),
  delete: (id) => api.delete(`/teachers/${id}`),
  uploadPhoto: (id, file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post(`/teachers/${id}/photo`, formData);
  },
};

export const authApi = {
  login: (username, password) => api.post('/auth/login', { username, password }),
  verify: () => api.get('/auth/verify'),
};

export const adminApi = {
  getDashboard: () => api.get('/admin/dashboard'),
  getImages: () => api.get('/admin/images'),
  uploadImage: (title, file) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title);
    return api.post(`/admin/images/upload?title=${encodeURIComponent(title)}`, formData);
  },
  deleteImage: (id) => api.delete(`/admin/images/${id}`),
};

export const reportsApi = {
  getStudentReports: (studentId) => api.get(`/reports/report-card/${studentId}`),
  createReport: (data) => api.post('/reports/report-card', data),
  downloadReportPdf: (reportId) => api.get(`/reports/report-card/${reportId}/pdf`, { responseType: 'blob' }),
  viewReportPdfUrl: (reportId) => `/api/reports/report-card/${reportId}/pdf?view=true`,
  downloadIdCard: (studentId) => api.get(`/reports/id-card/${studentId}/pdf`, { responseType: 'blob' }),
  viewIdCardUrl: (studentId) => `/api/reports/id-card/${studentId}/pdf?view=true`,
};

export const smsApi = {
  send: (data) => api.post('/sms/send', data),
  getLogs: () => api.get('/sms/logs'),
};

export default api;
