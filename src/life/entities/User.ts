import Role from "./Role";

export default interface User {
  id: number; // Optionnel, car il est généralement généré par la base de données
  username: string;
  passwordHash: string; // Stocke le mot de passe haché
  email: string; // Optionnel si non utilisé dans l'authentification
  createdDate: Date; // Date de création de l'utilisateur
  updatedDate: Date; // Date de la dernière mise à jour
  token: string; // Optionnel, utilisé pour l'authentification
  roles: Role[]; // Optionnel, utilisé pour les rôles
}
