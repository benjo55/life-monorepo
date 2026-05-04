import axios from "axios";
import { baseLife } from "./constants";

class AuthService {
  public apiBaseUrl: string;

  constructor() {
    this.apiBaseUrl = `${baseLife.baseURL}auth`; // Utilisation de baseLife pour éviter les erreurs d'URL
  }

  // 🔹 Inscription d'un nouvel utilisateur
  async register(
    username: string,
    password: string,
    email: string,
    roles: string[]
  ): Promise<void> {
    const userData = { username, password, email, roles };
    console.log("📤 Données envoyées à l'API /register :", userData);

    try {
      await axios.post(`${this.apiBaseUrl}/register`, userData);
    } catch (error) {
      console.error("Erreur lors de l'inscription :", error);
      throw error;
    }
  }

  // 🔹 Connexion de l'utilisateur et récupération du token
  async login(username: string, password: string): Promise<{ token: string }> {
    try {
      const response = await axios.post(`${this.apiBaseUrl}/login`, {
        username,
        password,
      });

      return response.data; // Retourne { token: "JWT-TOKEN" }
    } catch (error) {
      console.error("Erreur de connexion :", error);
      throw error;
    }
  }
}

export default new AuthService();
