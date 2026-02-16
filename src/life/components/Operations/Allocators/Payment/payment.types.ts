import { OperationSupportAllocation } from "../../../../entities/OperationSupportAllocation";

export type PaymentInputMode =
  | "AMOUNT"
  | "PERCENTAGE";

export interface PaymentState {
  inputMode: PaymentInputMode;
  amount: number;
  allocations: OperationSupportAllocation[];
  validationErrors: string[];
}
