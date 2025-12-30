import { create } from "zustand";

interface User {
  username: string;
  role: string;
  permissions: string[];
  token: string;
}

interface AuthState {
  user: User | null;
  login: (
    token: string,
    username: string,
    role: string,
    permissions: string[]
  ) => void;
  logout: () => void;
  isAuthenticated: () => boolean;
  hasPermission: (permission: string) => boolean;
}

// ✅ Ajout des types explicites
export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,

  login: (token, username, role, permissions) => {
    localStorage.setItem("jwt", token);
    set({ user: { token, username, role, permissions } });
  },

  logout: () => {
    localStorage.removeItem("jwt");
    set({ user: null });
  },

  isAuthenticated: () => {
    return !!get().user?.token;
  },

  hasPermission: (permission) => {
    return !!get().user?.permissions.includes(permission);
  },
}));
