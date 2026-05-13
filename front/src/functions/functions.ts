import { toast } from "react-toastify";

import { StoreApi, UseBoundStore } from "zustand";
import { BaseEntity, GeoJSONFeature } from "../components/Commons/interfaces";
import parsePhoneNumberFromString from "libphonenumber-js";

export function notifyAction(libelle: string) {
  const t: string = libelle;
  toast(t);
}

export function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

export type PropertyNames<T> = keyof T;

export type PropertyTypes<T> = {
  [K in keyof T]: T[K];
};

export type NumberOfProperties<T> = keyof T extends never
  ? 0
  : keyof T extends infer K
    ? K[]["length"]
    : never;

export interface EntityContext<T> {
  previousEntities: T[] | undefined;
}

interface EntityWithId {
  id: number;
}

export function hasId<T>(entity: T): entity is T & EntityWithId {
  return (entity as EntityWithId).id !== undefined;
}

export function getEntityId<T>(entity: T): number | undefined {
  if (hasId(entity)) {
    return entity.id;
  }
  return undefined;
}
// Example usage
// interface User {
//   name: string;
//   age: number;
//   isActive: boolean;
// }

// type UserPropertyNames = PropertyNames<User>; // "name" | "age" | "isActive"
// type UserPropertyTypes = PropertyTypes<User>; // { name: string; age: number; isActive: boolean }
// type UserNumberOfProperties = NumberOfProperties<User>; // 3

export type Entity = BaseEntity; // Définition de base pour les entités avec un champ `id`

export type EntityStore<T extends Entity> = {
  setEntityId: (id: T["id"]) => void;
  setEntityForm: (entity: T) => void;
};

export const handleDelete = <T extends Entity>(
  endpoint: string,
  store: UseBoundStore<StoreApi<EntityStore<T>>>,
  navigate: (path: string) => void,
) => {
  return () => {
    store.getState().setEntityId(0);
    navigate(endpoint);
  };
};

export const handleUpdate = <T extends Entity>(
  entity: T,
  store: UseBoundStore<StoreApi<EntityStore<T>>>,
) => {
  store.getState().setEntityId(entity.id);
  store.getState().setEntityForm({ ...entity });
};

export const parseObject = (object: string | null | undefined) => {
  if (!object || object.trim() === "") {
    return null; // 🔥 Évite `JSON.parse("")`
  }

  try {
    return JSON.parse(object);
  } catch (error) {
    console.error(
      "Erreur lors du parsing de l'objet :",
      error,
      "Valeur reçue :",
      object,
    );
    return null; // 🔥 Retourne `null` au lieu de planter l'application
  }
};

export const areAddressesEqual = (
  address1: GeoJSONFeature | string | null,
  address2: GeoJSONFeature | string | null,
) => {
  return JSON.stringify(address1 || {}) === JSON.stringify(address2 || {});
};

// Fonction pour formater le numéro de téléphone
export const formatPhoneNumber = (phone: string) => {
  const parsed = parsePhoneNumberFromString(phone);
  return parsed ? parsed.formatInternational() : phone; // Format avec espaces
};

export function capitalizeName(input: string): string {
  if (!input) return "";

  // Nettoyage des espaces superflus
  input = input.trim().replace(/\s+/g, " ");

  // Séparateurs à traiter : espace, tiret, apostrophe
  const separators = [" ", "-", "'"];

  let result = "";
  for (let i = 0; i < input.length; i++) {
    const currentChar = input[i];
    const prevChar = i > 0 ? input[i - 1] : "";

    if (i === 0 || separators.includes(prevChar)) {
      result += currentChar.toUpperCase();
    } else {
      result += currentChar.toLowerCase();
    }
  }

  return result;
}

export const getCityLabelFromGeoJSON = (
  geoJson: string | null | undefined,
): string => {
  if (!geoJson) return "❌ inconnue";
  try {
    const parsed = JSON.parse(geoJson);
    return parsed?.properties?.label || "❌ inconnue";
  } catch {
    return "❌ invalide";
  }
};

export function groupByFirstLetter<T>(items: T[], key: string = "entityName") {
  return items.reduce(
    (acc, item) => {
      const value = (item as Record<string, unknown>)[key];
      const first = typeof value === "string" ? value.charAt(0) : "";
      const letter = first ? first.toUpperCase() : "#";
      if (!acc[letter]) acc[letter] = [];
      acc[letter].push(item);
      return acc;
    },
    {} as Record<string, T[]>,
  );
}

export function extractAddressLabel(json: string): string {
  try {
    const obj = JSON.parse(json);
    if (obj?.properties?.label) return obj.properties.label;
  } catch {
    // Pas un JSON ? On affiche tel quel, ou rien.
  }
  return json;
}

export function valueFormatter(propertyName: string, value: string | null) {
  if (
    (propertyName === "PostalAddress" || propertyName === "TaxAddress") &&
    value
  ) {
    return extractAddressLabel(value);
  }
  return value ?? "(vide)";
}

export function sanitizeIsin(isin: string | undefined | null): string {
  return (isin ?? "")
    .trim()
    .replace(/[^A-Za-z0-9]/g, "")
    .toUpperCase();
}

export const formatEuro = (val: number | null | undefined) =>
  val !== null && val !== undefined
    ? val.toLocaleString("fr-FR", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }) + " €"
    : "-";

export function extractErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null) {
    const maybeAxios = error as {
      response?: { data?: unknown };
      message?: string;
    };

    if (maybeAxios.response?.data) {
      const data = maybeAxios.response.data;
      if (typeof data === "string") return data;
      if (typeof data === "object") {
        const dataObj = data as { message?: string; error?: string };
        return dataObj.message || dataObj.error || JSON.stringify(data);
      }
    }

    if (maybeAxios.message) return maybeAxios.message;
  }

  if (typeof error === "string") return error;
  return "Erreur inconnue.";
}

/**
 * Formate un nombre en pourcentage (fr-FR)
 * Ex : 0.1234 → 12,34 %
 * Si ton backend renvoie déjà en %, mets `multiply=false`
 */
export const formatPercent = (
  value?: number | null,
  digits: { min?: number; max?: number } = { min: 2, max: 2 },
): string => {
  if (value === null || value === undefined || isNaN(value)) return "–";

  return value.toLocaleString("fr-FR", {
    style: "percent",
    minimumFractionDigits: digits.min ?? 2,
    maximumFractionDigits: digits.max ?? 2,
  });
};

/**
 * Formate un nombre standard à la française (pas de symbole €)
 * Ex : 1234.567 → 1 234,567
 */
interface FormatOptions {
  min?: number;
  max?: number;
  currency?: boolean; // 🔥 ajout
}

export function formatNumberFr(value: number, options?: FormatOptions): string {
  const { min = 2, max = 2, currency = false } = options || {};

  const formatted = new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: min,
    maximumFractionDigits: max,
  }).format(value);

  return currency ? `${formatted} €` : formatted;
}
/**
 * Formate le nombre de parts avec 5 décimales et une virgule française.
 * Ex : 1234.56789 → "1 234,56789"
 */
export const formatShares = (value?: number | null): string => {
  if (value === null || value === undefined || isNaN(value)) return "–";
  return value.toLocaleString("fr-FR", {
    minimumFractionDigits: 5,
    maximumFractionDigits: 5,
  });
};

// src/utils/formatDateFr.ts

export function formatDateFr(
  date: string | Date,
  options?: Intl.DateTimeFormatOptions,
): string {
  const d = typeof date === "string" ? new Date(date) : date;

  if (isNaN(d.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    ...options,
  }).format(d);
}

export function formatDateTimeFr(date: string | Date): string {
  const d = typeof date === "string" ? new Date(date) : date;

  if (isNaN(d.getTime())) {
    return "";
  }

  const datePart = new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);

  const timePart = new Intl.DateTimeFormat("fr-FR", {
    hour: "numeric",
    minute: "2-digit",
  })
    .format(d)
    .replace(":", "h");

  return `${datePart} à ${timePart}`;
}

export const formatDateFrCapitalize = (date: string | Date) => {
  const d = new Date(date);
  const formatted = d.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
};
