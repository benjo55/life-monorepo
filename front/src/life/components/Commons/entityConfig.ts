import { z } from "zod";
import { CACHE_KEYS, ENDPOINTS } from "../../services/constants";

export const ENTITY_CONFIG = {
  brands: {
    cacheKey: CACHE_KEYS.BRANDS,
    endpoint: ENDPOINTS.BRANDS,
    label: "marque",
    fields: [
      { id: "brandCode", label: "Code Marque", placeholder: "Code Marque" },
      { id: "brandName", label: "Nom Marque", placeholder: "Nom Marque" },
    ],
    schema: z.object({
      brandCode: z.string().min(1, "Code marque requis"),
      brandName: z.string().min(1, "Nom marque requis"),
    }),
  },
  products: {
    cacheKey: CACHE_KEYS.PRODUCTS,
    endpoint: ENDPOINTS.PRODUCTS,
    label: "produit",
    fields: [
      { id: "productCode", label: "Code Produit", placeholder: "Code Produit" },
      { id: "productName", label: "Nom Produit", placeholder: "Nom Produit" },
    ],
  },
};

export type EntityType = keyof typeof ENTITY_CONFIG;
