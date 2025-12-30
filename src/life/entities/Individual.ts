import Identity from "./Identity";

export interface Individual extends Identity {
  type: "INDIVIDUAL"; // Surcharge
  firstName: string;
  lastName: string;
  birthDate?: Date;
  // autres champs spécifiques à une PP
  locked: boolean;
}

////// A RENOMMER En PERSON
