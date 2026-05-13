// Contracts.tsx
import { FaSackDollar } from "react-icons/fa6";
import { GiLifeBar } from "react-icons/gi";
import { useNavigate, useSearchParams } from "react-router-dom";
import { dataBeneficiaryClauseForm } from "../../datas/dataBeneficiaryClauses";
import { ContractForm } from "../../datas/dataContracts";
import { dataOperationForm } from "../../datas/dataOperations";
import Contract from "../../entities/Contract";
import usePreservedQueryReset from "../../hooks/usePreservedQueryReset";
import {
  Action,
  baseLife,
  CACHE_KEYS,
  ENDPOINTS,
} from "../../services/constants";
import {
  useBeneficiaryClauseStore,
  useContractStore,
  useOperationStore,
} from "../../storeEntity";
import EntityGrid, { ActionButton } from "../Commons/EntityGrid";
import { getContractPersonLabel } from "./contractUtils";

const Contracts = () => {
  usePreservedQueryReset();

  const navigate = useNavigate();
  const { setEntityForm: setOperationForm } = useOperationStore();
  const { setEntity, setEntityId } = useBeneficiaryClauseStore();
  const [searchParams] = useSearchParams();
  const productName = searchParams.get("productName") || "";

  const actionButtons: ActionButton<Contract>[] = [
    {
      label: "Créer une opération",
      color: "blue.600",
      icon: <FaSackDollar size={"32px"} />,
      onClick: (contract: Contract) => {
        // ✅ init form avec contractId
        setOperationForm((prev) => ({
          ...prev,
          dataOperationForm,
          contractId: contract.id,
        }));

        // ✅ on passe le contrat complet dans le state
        navigate("/operations/create", {
          state: {
            action: Action.CreateFrom,
            contract, // <-- objet complet
          },
        });
      },
    },
    {
      label: (contract) =>
        contract.beneficiaryClauseId && contract.beneficiaryClauseId > 0
          ? "Afficher la clause bénéficiaire"
          : "Créer une clause bénéficiaire",
      icon: (contract) => (
        <GiLifeBar
          size={"32px"}
          color={
            contract.beneficiaryClauseId && contract.beneficiaryClauseId > 0
              ? "purple"
              : "white"
          }
        />
      ),
      tooltip: (contract) =>
        contract.beneficiaryClauseId && contract.beneficiaryClauseId > 0
          ? "Afficher la clause bénéficiaire"
          : "Créer une clause bénéficiaire",
      onClick: (contract) => {
        setEntityId(0);

        if (contract.beneficiaryClauseId && contract.beneficiaryClauseId > 0) {
          navigate(`/beneficiaryClauses/${contract.beneficiaryClauseId}`);
        } else {
          // On met le contrat complet (avec person) dans le store
          setEntity({
            ...dataBeneficiaryClauseForm,
            contract,
            contractId: contract.id,
            beneficiaries: [],
            createdDate: new Date(),
            updatedDate: new Date(),
          });

          // On prépare le label pour affichage direct
          const personLabel = getContractPersonLabel(contract);

          navigate("/beneficiaryClauses/create", {
            state: { action: Action.CreateFrom, personLabel },
          });
        }
      },
    },
  ];

  return (
    <EntityGrid<Contract, ContractForm>
      path={baseLife}
      endpoint={ENDPOINTS.CONTRACTS}
      cacheKey={CACHE_KEYS.CONTRACTS}
      entityLabel="contrat"
      store={useContractStore}
      actionButtons={actionButtons}
      additionalLabel={productName}
      highlightValue={(c) =>
        `${c.currentValue.toLocaleString("fr-FR", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })} €`
      }
    />
  );
};

export default Contracts;