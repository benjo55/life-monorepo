import { OperationCategory } from "./operation.types";
import { OperationType } from "../../../../utils/operationLabels";

export function getOperationCategory(type: OperationType): OperationCategory {
  switch (type) {
    /* ================= INVEST ================= */
    case "InitialPayment":
    case "FreePayment":
    case "ScheduledPayment":
      return OperationCategory.INVEST;

    /* ================= DIVEST ================= */
    case "PartialWithdrawal":
    case "TotalWithdrawal":
    case "Advance":
    case "Donation":
    case "Succession":
    case "ConversionToAnnuity":
    case "ManagementFee":
    case "OperationFee":
      return OperationCategory.DIVEST;

    /* ================= ARBITRAGE ================= */
    case "Arbitrage":
    case "ScheduledArbitrage":
      return OperationCategory.ARBITRAGE;

    /* ================= OTHER ================= */
    default:
      return OperationCategory.OTHER;
  }
}
