export type BaseAPI = {
  baseURL: string;
  params: object;
  headers: { [key: string]: string };
};

const unsplashClientId = import.meta.env.VITE_UNSPLASH_CLIENT_ID;
const inseeBearerToken = import.meta.env.VITE_INSEE_BEARER_TOKEN;

export const baseLife: BaseAPI = {
  baseURL: "http://localhost:5247/api/",
  // baseURL: "https://api.euroboost.top/api/",
  params: {},
  headers: {},
};

export const baseUnsplash: BaseAPI = {
  baseURL: "https://api.unsplash.com/",
  params: unsplashClientId ? { client_id: unsplashClientId } : {},
  headers: {},
};

export const baseInsee: BaseAPI = {
  baseURL:
    import.meta.env.MODE === "production"
      ? "https://api.insee.fr/metadonnees/V1/geo"
      : "/api-insee",
  headers: {
    ...(inseeBearerToken
      ? { Authorization: `Bearer ${inseeBearerToken}` }
      : {}),
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  params: {},
};

const ENTITIES = [
  "persons",
  "compartments",
  "contracts",
  "products",
  "brands",
  "roles",
  "permissions",
  "operations",
  "communes",
  "insurers",
  "beneficiaryClauses",
  "beneficiaryClausePersons",
  "fieldDescriptions",
  "entityHistory",
  "financialSupports",
  "contractOptionTypes",
  "operations",
  "taxProfiles",
] as const;

export const ENDPOINTS = Object.fromEntries(
  ENTITIES.map((e) => [e.toUpperCase(), e]),
);

export const EXTENDED_ENDPOINTS = {
  ...ENDPOINTS,
  PERSONS_LIGHT: "persons/light",
  PERSONS_TYPEAHEAD: "persons/typeahead",
  FINANCIALSUPPORTS_TYPEAHEAD: "financialSupports/typeahead",
  CONTRACTS_BY_PRODUCT: "contracts/by-product",
  FIELD_DESCRIPTIONS_ENTITY_TABLES: "fieldDescriptions/entityTables",
  FIELD_DESCRIPTIONS_ENTITY_COLUMNS: "fieldDescriptions/entityColumns",
  FINANCIALSUPPORT_SEARCH_BY_ISIN: "financialSupports/searchByIsin",

  // Imports universels
  FINANCIALSUPPORT_IMPORT_TWELVE: "financialSupports/searchByIsinFromTwelve",
  FINANCIALSUPPORT_IMPORT_EOD: "financialSupports/searchByIsinWithHistory",
  FINANCIALSUPPORT_IMPORT_YAHOO: "financialSupports/searchByIsinCombined",

  // Tax engine
  TAXPROFILES_SIMULATE: "taxProfiles/simulate",
  TAXPROFILES_BY_FAMILY: "taxProfiles/family",
};

export const CACHE_KEYS = Object.fromEntries(
  ENTITIES.map((e) => [e.toUpperCase(), [e]]),
);

export const CACHE_KEY_SINGLE = Object.fromEntries(
  ENTITIES.map((e) => [e.toUpperCase(), e.slice(0, -1)]),
);

export enum Action {
  Create,
  CreateFrom,
  CreateFromBeneficiaryClause,
  Update,
  Patch,
  Delete,
  View,
}

export const RELATIONS = ["Conjoint", "Enfant", "Parent", "Ami", "Autre"];
