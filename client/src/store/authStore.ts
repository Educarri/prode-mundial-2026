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

  // Actions
  register: (
    email: string,
    username: string,
    password: string
  ) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  setUser: (user: User | null) => void;
  setAccessToken: (token: string | null) => void;
  clearError: () => void;
  loadFromStorage: () => void;
}

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

// Configurar axios con token por defecto
const api = axios.create({
  baseURL: API_URL,
});

export const useAuthStore = create<AuthStore>((set) => ({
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

  register: async (email, username, password) => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await api.post("/auth/register", {
        email,
        username,
        password,
      });

      set({
        user: data.user,
        accessToken: data.accessToken,
        isLoading: false,
      });

      localStorage.setItem("accessToken", data.accessToken);
      api.defaults.headers.common["Authorization"] = `Bearer ${data.accessToken}`;
    } catch (error: any) {
      const message =
        error.response?.data?.error || "Error al registrarse";
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await api.post("/auth/login", {
        email,
        password,
      });

      set({
        user: data.user,
        accessToken: data.accessToken,
        isLoading: false,
      });

      localStorage.setItem("accessToken", data.accessToken);
      api.defaults.headers.common["Authorization"] = `Bearer ${data.accessToken}`;
    } catch (error: any) {
      const message =
        error.response?.data?.error || "Error al iniciar sesión";
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  logout: () => {
    set({ user: null, accessToken: null });
    localStorage.removeItem("accessToken");
    delete api.defaults.headers.common["Authorization"];
  },

  loadFromStorage: () => {
    const token = localStorage.getItem("accessToken");
    if (token) {
      set({ accessToken: token });
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    }
  },
}));

// Cargar token del storage al iniciar
useAuthStore.getState().loadFromStorage();

export { api };
