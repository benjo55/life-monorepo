import axios from "axios";
import { baseLife } from "./constants"; // Assurez-vous que baseLife est bien exporté depuis constants.ts

const api = axios.create({
  baseURL: `${baseLife}/api`, // Utilisation de baseLife comme baseURL
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
