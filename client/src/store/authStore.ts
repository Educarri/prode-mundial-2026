import { create } from "zustand";
import axios from "axios";

export interface User {
  id: string;
  email: string;
  username: string;
  isAdmin: boolean;
}

interface AuthStore {
  user: User | null;
  accessToken: string | null;
  isLoading: boolean;
  error: string | null;

  fetchMe: () => Promise<void>;
  logout: () => void;
  setUser: (user: User | null) => void;
  setAccessToken: (token: string | null) => void;
  clearError: () => void;
  loadFromStorage: () => Promise<void>;
}

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  accessToken: null,
  isLoading: false,
  error: null,

  setUser: (user) => set({ user }),
  setAccessToken: (token) => {
    set({ accessToken: token });
    if (token) {
      localStorage.setItem("accessToken", token);
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    } else {
      localStorage.removeItem("accessToken");
      delete api.defaults.headers.common["Authorization"];
    }
  },
  clearError: () => set({ error: null }),

  fetchMe: async () => {
    const { data } = await api.get("/auth/me");
    set({ user: data.user });
  },

  logout: () => {
    api.post("/auth/logout").catch(() => {});
    set({ user: null, accessToken: null });
    localStorage.removeItem("accessToken");
    delete api.defaults.headers.common["Authorization"];
  },

  loadFromStorage: async () => {
    const token = localStorage.getItem("accessToken");
    if (!token) return;
    set({ accessToken: token });
    api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    try {
      await get().fetchMe();
    } catch {
      // token expirado o inválido — limpiar
      set({ accessToken: null, user: null });
      localStorage.removeItem("accessToken");
      delete api.defaults.headers.common["Authorization"];
    }
  },
}));

// Cargar token del storage al iniciar
useAuthStore.getState().loadFromStorage();

export { api };
