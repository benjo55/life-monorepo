import { OperationCategory } from "./operation.types";

export function getAmountSign(category: OperationCategory): number {
  switch (category) {
    case OperationCategory.INVEST:
      return 1;

    case OperationCategory.DIVEST:
      return -1;

    case OperationCategory.ARBITRAGE:
    case OperationCategory.OTHER:
    default:
      return 0;
  }
}
