// src/life/entities/ContractFinancialSupport.ts

import FinancialSupport from "./FinancialSupport";

export interface ContractFinancialSupport {
  id?: number;

  // Identité
  contractId: number;
  supportId: number;
  compartmentId?: number;

  support?: FinancialSupport;

  // 🔹 Données FSA (FinancialSupportAllocation)
  currentShares?: number; // parts actuelles (courantes après valorisation)
  currentAmount?: number; // montant courant (VL × shares)
  investedAmount?: number; // montant investi (somme historique des versements)

  allocationPercentage?: number;

  // 🔹 Données holdings consolidées éventuellement présentes dans ta structure
  totalShares?: number;
  totalInvested?: number;
  pru?: number; // prix de revient unitaire
  vl?: number; // dernière VL connue
  dateVL?: string | Date;
  performancePercent?: number;

  // Dates
  createdDate?: string | Date;
  updatedDate?: string | Date;
}