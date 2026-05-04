import { z } from "zod";

// Schéma pour les propriétés CityJSON
const CityJSONSchema = z.object({
  code: z.string(),
  uri: z.string(),
  type: z.string(),
  dateCreation: z.string(),
  intituleSansArticle: z.string(),
  typeArticle: z.string(),
  intitule: z.string(),
});
// Structure CityJSON par défaut
export const initialCityJSON = {
  code: "",
  uri: "",
  type: "",
  dateCreation: "",
  intituleSansArticle: "",
  typeArticle: "",
  intitule: "",
};

export default CityJSONSchema;
