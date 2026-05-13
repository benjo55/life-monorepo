import Identity from "./Identity";

export interface Company extends Identity {
  type: "COMPANY"; // Surcharge
  legalName: string;
  registrationNumber?: string;
  // autres champs spécifiques à une PM
  locked: boolean; // Pour le verrouillage
}
