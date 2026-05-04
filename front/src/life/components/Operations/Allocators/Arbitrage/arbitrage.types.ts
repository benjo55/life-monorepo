// arbitrage.types.ts
import { UiFlow } from "../OperationCore/operation.enums";
import {
  BaseSupportLine,
  BaseSummary,
  BaseCompartment,
} from "../OperationCore/operation.types";

/* =========================================================
   SUPPORT
========================================================= */

export interface ArbitrageSupportLine extends BaseSupportLine {
  compartmentId: number;

  flow?: UiFlow; // SOURCE | TARGET

  arbitrageAmount: number;
  arbitrageShares: number;

  newTotalShares: number;
  newTotalValue: number;

  newWeight: number;
  isNew?: boolean;
  isLocked?: boolean;
}

/* =========================================================
   COMPARTMENT
========================================================= */

export interface ArbitrageCompartment extends BaseCompartment<ArbitrageSupportLine> {
  totalSourceAmount?: number;
  totalTargetAmount?: number;
  isBalanced?: boolean;
}

/* =========================================================
   SUMMARY
========================================================= */

export interface ArbitrageSummary extends BaseSummary {
  totalSourceAmount: number;
  totalTargetAmount: number;
}

/* =========================================================
   VALIDATION
========================================================= */

export interface ArbitrageValidationError {
  compartmentId: number;
  message: string;
}

/* =========================================================
   STATE
========================================================= */

export interface ArbitrageState {
  compartments: ArbitrageCompartment[];
  summary: ArbitrageSummary;

  // 🔥 utilisé par le base reducer
  validationErrors: string[];

  // 🔥 spécifique arbitrage (UI avancée)
  validationDetails?: ArbitrageValidationError[];

  selectedSourceSupportIds: number[];
  selectedTargetSupportIds: number[];

  selectedCompartmentId?: number;
  totalOperationAmount: number;
}
