import { ZodSchema } from "zod";

export const validateForm = <T>(form: T, schema: ZodSchema<T>): boolean => {
  try {
    schema.parse(form);
    return true;
  } catch (e) {
    if (e instanceof Error) {
      alert(e.message); // Affiche l'erreur de validation
    }
    return false;
  }
};
