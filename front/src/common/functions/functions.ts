import { ChangeEvent, useCallback, useState } from "react";

type ChangeHandler<T> = (name: keyof T, value: T[keyof T]) => void;

export function useGenericForm<T>(
  initialValues: T,
  onSubmit: (values: T) => void,
) {
  const [values, setValues] = useState<T>(initialValues);

  const handleChange: ChangeHandler<T> = useCallback((name, value) => {
    setValues((prevValues) => ({
      ...prevValues,
      [name]: value,
    }));
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(values);
  };

  return {
    values,
    handleChange,
    handleSubmit,
  };
}

export function capitalizeFirstLetter(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
export type Event = ChangeEvent<
  HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
>;

export function FrenchDate(date: Date): string {
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDay();

  return day.toString() + "/" + month.toString() + "/" + year.toString();
}

export function dateFrench(date: string | Date): string {
  const validDate = new Date(date);
  const options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "numeric",
    day: "numeric",
  };

  if (isNaN(validDate.getTime())) {
    return "Date invalide"; // Gérer les dates invalides
  }
  return validDate.toLocaleDateString("fr-FR", options);
}

export function dateISO(dateString: string): string {
  // Séparer la date et l'heure si présent
  const [datePart, timePart] = dateString.split(" ");

  // Traiter la partie date (jour/mois/année)
  const [day, month, year] = datePart.split("/");

  // Si une partie heure existe, l'ajouter au format ISO
  if (timePart) {
    const [hours, minutes, seconds] = timePart.split(":");
    return `${year}-${month}-${day}T${hours || "00"}:${minutes || "00"}:${
      seconds || "00"
    }`;
  }

  // Si aucune heure n'est fournie, retourner uniquement la date
  return `${year}-${month}-${day}`;
}

export function isDate(obj: unknown): obj is Date {
  return obj instanceof Date && !isNaN(obj.getTime());
}

export const formatDateForDatetimeLocal = (
  date: string | Date | null | undefined,
): string => {
  if (!date) return ""; // Si la date est null ou undefined, retourner une chaîne vide

  let d: Date;
  if (typeof date === "string") {
    d = new Date(date);
  } else {
    d = date;
  }

  if (isNaN(d.getTime())) return ""; // Vérifier si la date est invalide

  return d.toISOString().slice(0, 16); // Format compatible avec datetime-local
};

export const toDateTimeLocalString = (date: unknown) => {
  // Si c’est déjà une string au bon format, la laisse tranquille
  if (typeof date === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(date)) {
    return date;
  }
  if (date instanceof Date) {
    return date.toISOString().slice(0, 16);
  }
  return "";
};

export const calculateAge = (birthDate: string | Date): number => {
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
};

export const calculateAgeWithMonths = (birthDate: string | Date): string => {
  const today = new Date();
  const birth = new Date(birthDate);

  // Vérification si la date de naissance est valide
  if (isNaN(birth.getTime())) {
    throw new Error("Date de naissance invalide");
  }

  // Calcul des années et des mois
  let years = today.getFullYear() - birth.getFullYear();
  let months = today.getMonth() - birth.getMonth();

  // Ajustement si le mois actuel est antérieur au mois de naissance
  if (months < 0) {
    years--;
    months += 12;
  }

  // Ajustement si le jour actuel est antérieur au jour de naissance
  if (today.getDate() < birth.getDate()) {
    months--;
    if (months < 0) {
      years--;
      months = 11;
    }
  }

  // Construction du résultat
  const yearText = years > 1 ? `${years} ans` : years === 1 ? "1 an" : "";
  const monthText =
    months > 1 ? `${months} mois` : months === 1 ? "1 mois" : "";

  return [yearText, monthText].filter((part) => part).join(" et ") || "0 mois";
};

/**
 * Convertit une date sous forme de chaîne au format DD/MM/YYYY HH:mm:ss
 * en une chaîne compatible avec le type "datetime-local" (YYYY-MM-DDTHH:mm).
 *
 * @param dateString - La date sous forme de chaîne (format attendu : DD/MM/YYYY HH:mm:ss).
 * @returns Une chaîne au format "YYYY-MM-DDTHH:mm" ou une chaîne vide si l'entrée est invalide.
 */
export const convertToDatetimeLocalFormat = (
  dateString: string | undefined,
): string => {
  if (!dateString) {
    console.error("Invalid dateString: undefined or empty");
    return ""; // Retourne une chaîne vide si la date est invalide
  }

  try {
    // Vérifie si la chaîne est au format ISO déjà
    if (dateString.includes("T")) {
      // Extrait uniquement la partie "YYYY-MM-DDTHH:mm"
      return dateString.slice(0, 16);
    }

    // Traite les formats non ISO (ex. DD/MM/YYYY HH:mm:ss)
    const [datePart, timePart] = dateString.split(" ");
    const [day, month, year] = datePart.split("/").map(Number);
    const [hour, minute] = timePart.split(":").map(Number);

    // Vérifie si les parties sont valides
    if (!day || !month || !year || !hour || !minute || day > 31 || month > 12) {
      throw new Error("Invalid date parts");
    }

    // Formate la date au format attendu pour datetime-local
    return `${year.toString().padStart(4, "0")}-${month
      .toString()
      .padStart(2, "0")}-${day.toString().padStart(2, "0")}T${hour
      .toString()
      .padStart(2, "0")}:${minute.toString().padStart(2, "0")}`;
  } catch (error) {
    console.error("Error parsing dateString:", dateString, error);
    return ""; // Retourne une chaîne vide si une erreur se produit
  }
};

export const getCityLabel = (birthCity: string | undefined): string => {
  if (!birthCity) return "";
  try {
    const parsed = JSON.parse(birthCity);
    const { name, postalCode, region } = parsed.properties || {};
    return `${name}${postalCode ? ` (${postalCode})` : ""}${
      region ? `, ${region}` : ""
    }`;
  } catch {
    return birthCity; // fallback brut
  }
};

export function toProperCase0(input: string): string {
  return input.replace(
    /([a-zA-ZÀ-ÿ])([a-zA-ZÀ-ÿ]*)/g,
    (_, firstLetter, rest) => {
      return firstLetter.toUpperCase() + rest.toLowerCase();
    },
  );
}

export function toProperCase(input: string): string {
  if (!input) return "";

  // Particules à laisser en minuscule si elles ne sont pas en début
  const lowerCaseParticles = new Set([
    "de",
    "du",
    "des",
    "la",
    "le",
    "les",
    "van",
    "von",
    "den",
    "der",
    "di",
    "da",
    "della",
    "del",
    "dos",
    "das",
    "y",
    "l’",
    "l'",
    "d’",
    "d'",
  ]);

  return input
    .trim()
    .split(/([ \-’'])/) // découpe mais garde les séparateurs
    .map((part, index, arr) => {
      // Si c’est un séparateur (espace, tiret, apostrophe)
      if (/^[ \-’']$/.test(part)) return part;

      const isFirst = index === 0 || /^[ \-’']$/.test(arr[index - 1]);
      const lower = part.toLowerCase();

      // Particule en minuscule (si pas le premier mot)
      if (!isFirst && lowerCaseParticles.has(lower)) {
        return lower;
      }

      // Cas acronyme (ex: "IS", "USA") → conserve
      if (part === part.toUpperCase() && part.length <= 4) {
        return part;
      }

      // Par défaut → Majuscule + reste en minuscule
      return part.charAt(0).toUpperCase() + part.slice(1).toLowerCase();
    })
    .join("");
}
