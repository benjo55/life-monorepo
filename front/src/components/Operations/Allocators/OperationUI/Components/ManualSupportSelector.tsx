import { useState, useEffect } from "react";
import FinancialSupport from "../../../../../entities/FinancialSupport";
import {
  baseLife,
  EXTENDED_ENDPOINTS,
} from "../../../../../services/constants";
import Typeahead from "../../../../Commons/Basic/Typeahead";
import { Box } from "@chakra-ui/react";

interface Props {
  selectedCompartmentId?: number;
  dispatch: React.Dispatch<{ type: string; payload?: unknown }>;
}

const ManualSupportSelector: React.FC<Props> = ({
  selectedCompartmentId,
  dispatch,
}) => {
  const [newSupport, setNewSupport] = useState<FinancialSupport | null>(null);

  useEffect(() => {
    if (!newSupport || selectedCompartmentId === undefined) return;

    dispatch({
      type: "ADD_SUPPORT",
      payload: {
        compartmentId: selectedCompartmentId,
        support: newSupport,
      },
    });

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNewSupport(null);
  }, [newSupport, selectedCompartmentId, dispatch]);

  return (
    <Box>
      <Typeahead<FinancialSupport>
        placeholder="Rechercher un support (libellé ou ISIN)..."
        apiEndpoint={`${baseLife.baseURL}${EXTENDED_ENDPOINTS.FINANCIALSUPPORTS_TYPEAHEAD}`}
        onSelectTypeahead={(s) => setNewSupport(s ?? null)}
        selectedItem={
          newSupport ? `${newSupport.label} (${newSupport.isin})` : ""
        }
        renderTypeahead={(s: FinancialSupport) => (
          <Box p={2}>
            {s.label} ({s.isin})
          </Box>
        )}
      />
    </Box>
  );
};

export default ManualSupportSelector;
