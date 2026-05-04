import FinancialSupport from "./FinancialSupport";

/**
 * Étend un support classique avec les infos de détention réelles et multi-compartiment.
 */
export default interface SupportWithHoldings {
  supportId: number;
  support: FinancialSupport;

  // Informations du support (en doublon avec FinancialSupport, mais normal car endpoint optimisé)
  label: string;
  isin: string;
  // Informations de valorisation
  vl: number; // <- ajoute vl
  dateVL: string; // <- ajoute dateVL

  // 🧮 Données de détention
  currentShares?: number | null;
  currentAmount?: number | null;

  // 🧩 Données multi-compartiment
  compartments?: number[];
  isMultiCompartment?: boolean;

  // Lien compartiment éventuel
  compartmentId?: number | null;
}