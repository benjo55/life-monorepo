// countries.ts
import { getCountries, getCountryCallingCode } from "libphonenumber-js";

const regionNames = new Intl.DisplayNames(["fr"], { type: "region" });

export interface Country {
  code: string;
  dialCode: string;
  label: string;
}

export const countries: Country[] = getCountries().map((code) => ({
  code,
  dialCode: `+${getCountryCallingCode(code)}`,
  label: regionNames.of(code) || code,
}));
