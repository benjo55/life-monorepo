import { z } from "zod";
import { GeoJSONFeature } from "../components/Commons/interfaces";

// Schéma pour la géométrie GeoJSON
const GeoJSONGeometrySchema = z.object({
  type: z.literal("Point"), // Pour l'instant limité au type "Point"
  coordinates: z.tuple([z.number(), z.number()]), // Tableau [longitude, latitude]
});

// Schéma pour les propriétés GeoJSON
const GeoJSONPropertiesSchema = z.object({
  label: z.string(), // Par exemple, une étiquette ou description de l'adresse
  housenumber: z.string().optional(), // Numéro de rue
  postcode: z.string().optional(), // Code postal
  citycode: z.string().optional(), // Code INSEE de la commune
  city: z.string().optional(), // Nom de la commune
  street: z.string().optional(), // Nom de la rue
});

// Structure GeoJSON par défaut
export const initialGeoJson: GeoJSONFeature = {
  type: "Feature",
  geometry: { type: "Point", coordinates: [0, 0] }, // Strictement un tableau de deux nombres
  properties: {
    label: "",
    housenumber: "",
    postcode: "",
    citycode: "",
    city: "",
    street: "",
  },
};

// Schéma principal pour une entité GeoJSONFeature
const GeoJSONFeatureSchema = z.object({
  type: z.literal("Feature"), // Le type doit être "Feature"
  geometry: GeoJSONGeometrySchema, // Sous-schéma pour la géométrie
  properties: GeoJSONPropertiesSchema, // Sous-schéma pour les propriétés optionnelles
});

export default GeoJSONFeatureSchema;
