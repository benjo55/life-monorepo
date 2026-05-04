// Allocators/OperationCore/operation.types.ts

import { UiFlow } from "./operation.enums";

export interface ValueItem {
  id: number;
  value: number;
}

export interface ProrataAllocation {
  id: number;
  amount: number;
}

export interface ShareComputation {
  shares: number;
}

export interface WeightComputation {
  weight: number;
}

export interface BaseSupportLine {
  supportId: number;
  supportName: string;

  compartmentId?: number; // 🔥 ajouté pour faciliter les calculs, à vérifier si on peut l'avoir dès le départ

  isin?: string;

  nav: number;
  navDate: string;

  existingShares: number;
  existingValue: number;

  newWeight: number;

  flow?: UiFlow;
  isNew?: boolean; // 🔥 flag pour différencier les nouveaux supports
}

export interface BaseCompartment<TSupport extends BaseSupportLine> {
  compartmentId: number;
  compartmentName: string;
  supports: TSupport[];
}

export interface BaseSummary {
  totalAmount: number;
  totalShares: number;
  totalValue: number;
}

export enum OperationCategory {
  INVEST = "INVEST",
  DIVEST = "DIVEST",
  ARBITRAGE = "ARBITRAGE",
  OTHER = "OTHER",
}

export type BaseAllocationAction<TState> =
  | { type: "INIT"; payload: TState }
  | {
      type: "SET_TOTAL_AMOUNT";
      payload: {
        amount: number;
        selectedCompartmentId?: number;
      };
    }
  | {
      type: "SET_SUPPORT_WEIGHT";
      payload: {
        compartmentId: number;
        supportId: number;
        weight: number;
      };
    }
  | { type: "RESET_WEIGHTS" }
  | { type: "RECOMPUTE" };
