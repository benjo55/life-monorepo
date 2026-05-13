import ContributionSupportAllocator from "./Contribution/ContributionSupportAllocator";
import WithdrawalSupportAllocator from "./Withdrawal/WithdrawalSupportAllocator";
import ArbitrageSupportAllocator from "./Arbitrage/ArbitrageSupportAllocator";

import Contract from "../../../entities/Contract";
import { OperationType } from "../../../utils/operationLabels";
import { OperationCategory } from "./OperationCore/operation.types";
import { getOperationCategory } from "./OperationCore/operation.category";
import { OperationForm } from "../../../datas/dataOperations";

/* =========================================================
   TYPES
========================================================= */

interface Props {
  contract: Contract;
  operationType: OperationType;
  entityForm: OperationForm;
  setEntityForm: (
    form: OperationForm | ((prev: OperationForm) => OperationForm),
  ) => void;
}

/* =========================================================
   MAP CATEGORY → COMPONENT
========================================================= */

type AllocatorProps = Props;

const allocatorMap: Partial<
  Record<OperationCategory, React.FC<AllocatorProps>>
> = {
  [OperationCategory.INVEST]: ContributionSupportAllocator,
  [OperationCategory.DIVEST]: WithdrawalSupportAllocator,
  [OperationCategory.ARBITRAGE]: ArbitrageSupportAllocator,
};

/* =========================================================
   COMPONENT
========================================================= */

const OperationSupportsAllocator: React.FC<Props> = ({
  operationType,
  contract,
  entityForm,
  setEntityForm,
}) => {
  const category = getOperationCategory(operationType);
  const Allocator = allocatorMap[category];

  if (!Allocator) {
    console.warn(
      `[OperationSupportsAllocator] No allocator for category: ${category} (type: ${operationType})`,
    );
    return null;
  }

  return (
    <Allocator
      contract={contract}
      operationType={operationType}
      entityForm={entityForm}
      setEntityForm={setEntityForm}
    />
  );
};

export default OperationSupportsAllocator;
