import { create } from 'zustand';
import { api } from '../lib/api.js';

export const useAuthStore = create((set, get) => ({
  token: localStorage.getItem('gympro_token'),
  user: null,
  profile: null,
  loading: true,
  initialize: async () => {
    const token = localStorage.getItem('gympro_token');
    if (!token) {
      set({ loading: false, token: null, user: null, profile: null });
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      set({ token, user: data.user, profile: data.profile, loading: false });
    } catch {
      localStorage.removeItem('gympro_token');
      set({ token: null, user: null, profile: null, loading: false });
    }
  },
  login: async (payload) => {
    const { data } = await api.post('/auth/login', payload);
    localStorage.setItem('gympro_token', data.token);
    set({ token: data.token, user: data.user, profile: data.profile, loading: false });
    return data;
  },
  register: async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('gympro_token', data.token);
    set({ token: data.token, user: data.user, profile: data.profile, loading: false });
    return data;
  },
  refresh: async () => get().initialize(),
  logout: () => {
    localStorage.removeItem('gympro_token');
    set({ token: null, user: null, profile: null, loading: false });
  }
}));
