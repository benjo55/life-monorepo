import {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
} from "react";
import AuthService from "../services/AuthService";
import axios from "axios";
import User from "../entities/User";

interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => Promise<void>;
  register: (
    username: string,
    password: string,
    email: string,
    roles: string[],
  ) => Promise<void>; // ✅ Ajout de `email` et `role`
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AuthContextType["user"] | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      loadUserFromToken(token);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadUserFromToken = async (token: string) => {
    try {
      console.log("🔍 Token envoyé à /me:", token); // ✅ Vérifie que le token est bien récupéré

      const response = await axios.get(`${AuthService.apiBaseUrl}/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        }, // ✅ Vérifie bien `Bearer`
      });

      console.log("✅ Données utilisateur reçues :", response.data);
      setUser(response.data);
    } catch (error) {
      console.error("❌ Erreur lors du chargement de l'utilisateur :", error);
      logout();
    }
  };

  const login = async (username: string, password: string) => {
    try {
      const { token } = await AuthService.login(username, password);
      console.log("Token reçu après connexion:", token); // Debug

      localStorage.setItem("token", token);
      await loadUserFromToken(token);
    } catch (error) {
      console.error("Échec de la connexion :", error);
      throw error;
    }
  };

  const register = async (
    username: string,
    password: string,
    email: string,
    roles: string[],
  ) => {
    try {
      console.log("🔍 Envoi des données d'inscription :", {
        username,
        password,
        email,
        roles,
      });

      await AuthService.register(username, password, email, roles); // ✅ Correction : envoyer `email` et `role`
    } catch (error) {
      console.error("Échec de l'inscription :", error);
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth doit être utilisé avec AuthProvider");
  }
  return context;
};
