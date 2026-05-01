import axios from 'axios';
import { useAuthStore } from '../store/auth';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add auth interceptor
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth
export const register = async (data: {
  email: string;
  password: string;
  name: string;
  organizationName: string;
}) => {
  const res = await api.post('/auth/register', data);
  return res.data;
};

export const login = async (data: { email: string; password: string }) => {
  const res = await api.post('/auth/login', data);
  return res.data;
};

export const forgotPassword = async (data: { email: string }) => {
  const res = await api.post('/auth/forgot-password', data);
  return res.data;
};

export const resetPassword = async (data: { token: string; password: string }) => {
  const res = await api.post('/auth/reset-password', data);
  return res.data;
};

export const startMobileOtp = async (data: { phone: string; mode: 'login' | 'register'; name?: string; organizationName?: string }) => {
  const res = await api.post('/auth/mobile-otp/start', data);
  return res.data;
};

export const verifyMobileOtp = async (data: { phone: string; otp: string; mode: 'login' | 'register'; name?: string; organizationName?: string }) => {
  const res = await api.post('/auth/mobile-otp/verify', data);
  return res.data;
};

export const getMe = async () => {
  const res = await api.get('/auth/me');
  return res.data;
};

// Profiles
export const getProfiles = async () => {
  const res = await api.get('/profiles');
  return res.data;
};

export const addProfile = async (data: any) => {
  const res = await api.post('/profiles', data);
  return res.data;
};

export const updateProfile = async (id: string, data: any) => {
  const res = await api.patch(`/profiles/${id}`, data);
  return res.data;
};

export const deleteProfile = async (id: string) => {
  const res = await api.delete(`/profiles/${id}`);
  return res.data;
};

export const testConnection = async (data: any) => {
  const res = await api.post('/profiles/test-connection', data);
  return res.data;
};

export const syncProfile = async (id: string) => {
  const res = await api.post(`/profiles/${id}/sync`);
  return res.data;
};

// Reviews
export const getReviews = async (params?: { 
  page?: number; 
  limit?: number; 
  status?: string; 
  profileId?: string; 
}) => {
  const res = await api.get('/reviews', { params });
  return res.data;
};

export const getReview = async (id: string) => {
  const res = await api.get(`/reviews/${id}`);
  return res.data;
};

export const respondReview = async (id: string, data: { finalText: string }) => {
  const res = await api.patch(`/reviews/${id}/respond`, data);
  return res.data;
};

export const ignoreReview = async (id: string) => {
  const res = await api.patch(`/reviews/${id}/ignore`);
  return res.data;
};

// Notifications
export const getNotifications = async () => {
  const res = await api.get('/notifications');
  return res.data;
};

export const markAsRead = async (id: string) => {
  const res = await api.patch(`/notifications/${id}/read`);
  return res.data;
};

export const markAllAsRead = async () => {
  const res = await api.patch('/notifications/read-all');
  return res.data;
};

export const registerDeviceToken = async (data: { token: string; platform: string }) => {
  const res = await api.post('/notifications/device-token', data);
  return res.data;
};

// Analytics
export const getAnalytics = async (range: string = '7d') => {
  const res = await api.get('/analytics', { params: { range } });
  return res.data;
};

// Settings
export const getSettings = async () => {
  const res = await api.get('/settings');
  return res.data;
};

export const updateSettings = async (data: any) => {
  const res = await api.patch('/settings', data);
  return res.data;
};

export const getTeamMembers = async () => {
  const res = await api.get('/settings/team-members');
  return res.data;
};

export const updateMyProfile = async (data: { name?: string; email?: string }) => {
  const res = await api.patch('/settings/me', data);
  return res.data;
};

export const changeMyPassword = async (data: { currentPassword: string; newPassword: string }) => {
  const res = await api.post('/settings/change-password', data);
  return res.data;
};

export const validateInviteToken = async (token: string) => {
  const res = await api.get('/auth/invite/validate', { params: { token } });
  return res.data;
};

export const verifyInvite = async (data: { token: string; password: string; name?: string }) => {
  const res = await api.post('/auth/invite/verify', data);
  return res.data;
};

export const inviteTeamMember = async (data: { name: string; email: string; department: string }) => {
  const res = await api.post('/settings/team-members', data);
  return res.data;
};

export const updateTeamMember = async (id: string, data: any) => {
  const res = await api.patch(`/settings/team-members/${id}`, data);
  return res.data;
};

export const deleteTeamMember = async (id: string) => {
  const res = await api.delete(`/settings/team-members/${id}`);
  return res.data;
};

export const resendTeamInvite = async (id: string) => {
  const res = await api.post(`/settings/team-members/${id}/resend-invite`);
  return res.data;
};

export const seedSampleDashboardData = async () => {
  const res = await api.post('/settings/sample-data/seed');
  return res.data;
};

export const clearSampleDashboardData = async () => {
  const res = await api.delete('/settings/sample-data');
  return res.data;
};