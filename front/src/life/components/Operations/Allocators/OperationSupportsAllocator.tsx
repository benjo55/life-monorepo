import Contract from "../../../entities/Contract";
import { OperationSupportAllocation } from "../../../entities/OperationSupportAllocation";
import PaymentSupportAllocator from "./Payment/PaymentSupportAllocator";
import WithdrawalSupportAllocator from "./Withdrawal/WithdrawalSupportAllocator";

interface Props {
  operationType: string;
  contract: Contract;
  onAllocationsChange?: (allocations: OperationSupportAllocation[]) => void;
}

const withdrawalTypes = [
  "PartialWithdrawal",
  "ScheduledWithdrawal",
  "TotalWithdrawal",
] as const;

const paymentTypes = ["InitialPayment", "Payment", "ScheduledPayment"] as const;

const OperationSupportsAllocator: React.FC<Props> = (props) => {
  const { operationType } = props;

  if (withdrawalTypes.includes(operationType as any)) {
    return <WithdrawalSupportAllocator {...props} />;
  }

  if (paymentTypes.includes(operationType as any)) {
    return <PaymentSupportAllocator {...props} />;
  }

  return null;
};

export default OperationSupportsAllocator;
