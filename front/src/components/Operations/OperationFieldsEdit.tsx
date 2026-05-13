import { OperationForm } from "../../datas/dataOperations";
import Contract from "../../entities/Contract";
import SupportWithHoldings from "../../entities/SupportWithHoldings";
import { Action, baseLife, ENDPOINTS } from "../../services/constants";
import { RenderTypeahead } from "../../utils/helpers";
import { operationLabels } from "../../utils/operationLabels";
import CurrencyMenu from "../Commons/Basic/CurrencyMenu";
import { FormProps } from "../Commons/interfaces";
import ContractSituationView from "../Contracts/ContractSituationView/ContractSituationView";
import { generateDetailsFieldsEdit } from "./OperationDetailsFields";

export interface OperationFieldsLogic {
  mode: "amount" | "percentage" | "shares";
  setMode: (val: "amount" | "percentage" | "shares") => void;
  allocations: {
    supportId: number;
    compartmentId: number;
    amount?: number;
    percentage?: number;
    shares?: number;
  }[];
  setAllocations: React.Dispatch<
    React.SetStateAction<
      {
        supportId: number;
        compartmentId: number;
        amount?: number;
        percentage?: number;
        shares?: number;
      }[]
    >
  >;
  availableSupports?: SupportWithHoldings[];
  showSituation?: boolean;
  onBelowMinChange?: (hasBelowMin: boolean) => void;
  hasExistingOps?: boolean;
  withdrawalMode: "bySupport" | "byCompartment" | "byPercentage";
  setWithdrawalMode: (
    m: "bySupport" | "byCompartment" | "byPercentage",
  ) => void;
  allocatorComponent?: React.ReactNode;
}

export const generateOperationFieldsEdit = (
  entityForm: OperationForm,
  action: Action,
  descriptions: Record<string, string> = {},
  setEntityForm?: (form: OperationForm) => void,
  contract?: Contract,
  selectedContractLabel?: string,
  setSelectedContractLabel?: (val: string) => void,
  logic?: OperationFieldsLogic,
): FormProps["fields"] => {
  const { allocatorComponent } = logic ?? {
    mode: "percentage",
    setMode: () => {},
    allocations: [],
    setAllocations: () => {},
    availableSupports: [],
    onBelowMinChange: undefined,
    withdrawalMode: "bySupport",
    setWithdrawalMode: () => {},
    allocatorComponent: null,
  };

  const fields: FormProps["fields"] = [
    {
      id: "contractId",
      label: "Contrat",
      type: action === Action.Create ? "typeahead" : "text",
      disabled: action === Action.CreateFrom || action === Action.Update,
      placeholder: "Choisir un contrat",
      value:
        (action === Action.CreateFrom || action === Action.Update) && contract
          ? `${contract.contractNumber} - ${contract.contractLabel}${
              contract.person
                ? ` (${contract.person.firstName} ${contract.person.lastName})`
                : ""
            }`
          : selectedContractLabel || "",
      selectedItem: selectedContractLabel,
      apiEndpoint: `${baseLife.baseURL}${ENDPOINTS.CONTRACTS}`,
      onSelectTypeahead: (item: Contract) => {
        if (setEntityForm) {
          setEntityForm({
            ...entityForm,
            contractId: item.id,
          });
        }
        setSelectedContractLabel?.(
          `${item.contractNumber} - ${item.contractLabel}${
            item.person
              ? ` (${item.person.firstName} ${item.person.lastName})`
              : ""
          }`,
        );
      },
      renderTypeahead: (item: Contract) => (
        <RenderTypeahead
          item={item}
          label="Contrat"
          fields={`${item.contractNumber} - ${item.contractLabel}${
            item.person
              ? ` (${item.person.firstName} ${item.person.lastName})`
              : ""
          }`}
        />
      ),
      description: descriptions["ContractId"],
      group: "🔗 Lien contrat",
    },
  ];

  const allTypes = Object.entries(operationLabels).map(([value, config]) => ({
    value,
    label: config.label,
  }));

  const filteredTypes = logic?.hasExistingOps
    ? allTypes.filter((t) => t.value !== "InitialPayment")
    : allTypes.filter((t) => t.value === "InitialPayment");

  fields.push({
    id: "type",
    label: "Type d'opération",
    type: "radio",
    value: entityForm.type,
    items: filteredTypes,
    group: "⚙️ Opération",
  });

  fields.push(
    {
      id: "operationDate",
      label: "Date",
      type: "datetime-local",
      value: entityForm.operationDate,
      group: "⚙️ Opération",
    },
    {
      id: "currency",
      label: "Devise",
      type: "react",
      value: (
        <CurrencyMenu
          value={entityForm.currency || "EUR"}
          onChange={(code) => {
            if (setEntityForm) {
              setEntityForm({
                ...entityForm,
                currency: code,
              });
            }
          }}
        />
      ),
      group: "⚙️ Opération",
    },
    {
      id: "contractSituation",
      label: "Situation actuelle du contrat",
      type: "react",
      hidden: !logic?.showSituation,
      value:
        logic?.showSituation && contract ? (
          <ContractSituationView contract={contract} />
        ) : null,
      group: "📊 Contexte",
    },
    {
      id: "allocations",
      label: "Répartition supports",
      type: "react",
      value: allocatorComponent ?? null,
      group: "💰 Supports",
    },
  );

  if (setEntityForm) {
    fields.push(...generateDetailsFieldsEdit(entityForm, setEntityForm));
  }

  return fields;
};
