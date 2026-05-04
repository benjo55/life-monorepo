import { Button, Select, Input } from "@chakra-ui/react";
import Contract from "../../../../entities/Contract";
import { computePaymentProrata } from "./paymentCalculations";
import { usePaymentReducer } from "./usePaymentReducer";

interface Props {
  contract: Contract;
}

const PaymentSupportAllocator: React.FC<Props> = ({ contract }) => {
  const [state, dispatch] = usePaymentReducer({
    inputMode: "AMOUNT",
    amount: 0,
    allocations: [],
    validationErrors: [],
  });

  const handleSimulate = () => {
    if (!state.amount || state.amount <= 0) return;

    const allSupports =
      contract.compartments?.flatMap((c: any) => c.supports ?? []) ?? [];

    const result = computePaymentProrata(allSupports, state.amount);

    dispatch({
      type: "SET_ALLOCATIONS",
      payload: result,
    });
  };

  return (
    <>
      <Select
        value={state.inputMode}
        onChange={(e) =>
          dispatch({
            type: "SET_MODE",
            payload: e.target.value as any,
          })
        }
      >
        <option value="AMOUNT">Montant</option>
        <option value="PERCENTAGE">% (à implémenter)</option>
      </Select>

      <Input
        type="number"
        placeholder="Montant à investir"
        value={state.amount}
        onChange={(e) =>
          dispatch({
            type: "SET_AMOUNT",
            payload: Number(e.target.value) || 0,
          })
        }
      />

      <Button onClick={handleSimulate}>Simuler versement</Button>
    </>
  );
};

export default PaymentSupportAllocator;
