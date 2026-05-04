import {
  Badge,
  Box,
  Link,
  Table,
  Tbody,
  Td,
  Th,
  Thead,
  Tr,
} from "@chakra-ui/react";
import { OperationForm } from "../../datas/dataOperations";
import Contract from "../../entities/Contract";
import Operation from "../../entities/Operation";
import SupportWithHoldings from "../../entities/SupportWithHoldings";
import {
  formatEuro,
  formatNumberFr,
  formatShares,
  formatDateTimeFr,
} from "../../functions/functions";
import { Action, baseLife, ENDPOINTS } from "../../services/constants";
import {
  generateDetailsFieldsRead,
  generateDetailsFieldsEdit,
} from "./OperationDetailsFields";
import { useFinancialSupportStore } from "../../storeEntity";
import { RenderTypeahead } from "../../utils/helpers";
import {
  getOperationLabel,
  getOperationStatusLabel,
  operationLabels,
} from "../../utils/operationLabels";
import CurrencyMenu from "../Commons/Basic/CurrencyMenu";
import { FormProps } from "../Commons/interfaces";
import ContractSituationView from "../Contracts/ContractSituationView/ContractSituationView";

// ------------------ LECTURE ------------------
export const generateOperationFieldsRead = (
  entity: Operation,
  descriptions: Record<string, string> = {},
  contract?: Contract,
  navigate?: (path: string) => void, // ✅ injection optionnelle depuis le parent
): FormProps["fields"] => {
  // Pour navigation vers la fiche support
  const fields: FormProps["fields"] = [
    {
      id: "contractId",
      label: "Contrat",
      value: contract
        ? `${contract.contractNumber} - ${contract.contractLabel}${
            contract.person
              ? ` (${contract.person.firstName} ${contract.person.lastName})`
              : ""
          }`
        : `Contrat #${entity.contractId}`,
      link: `/contracts/${contract?.id ?? entity.contractId}`,
      description: descriptions["ContractId"],
      group: "🔗 Liens",
    },
    {
      id: "type",
      label: "Type",
      value: entity?.type ? getOperationLabel(entity.type) : "",
      description: descriptions["Type"],
      group: "Opération",
    },
    {
      id: "status",
      label: "Statut",
      value: entity?.status ? getOperationStatusLabel(entity.status) : "",
      description: descriptions["Status"],
      group: "Opération",
    },
    {
      id: "operationDate",
      label: "Date d'effet",
      value: formatDateTimeFr(entity.operationDate),
      description: descriptions["OperationDate"],
      group: "Opération",
    },
    {
      id: "amount",
      label: "Montant",
      value: formatEuro(entity.amount ?? 0),
      description: descriptions["Amount"],
      group: "Opération",
    },
    {
      id: "currency",
      label: "Devise",
      value: entity.currency,
      description: descriptions["Currency"],
      group: "Opération",
    },
  ];

  // --- Allocations ---
  if (entity.allocations && entity.allocations.length > 0) {
    const totalAmount = entity.allocations.reduce(
      (s, a) => s + (a.amount ?? 0),
      0,
    );
    const totalPct = entity.allocations.reduce(
      (s, a) => s + (a.percentage ?? 0),
      0,
    );
    const totalParts = entity.allocations.reduce((s, a) => {
      const isPending = entity.status === "Pending";
      const parts = isPending ? (a.estimatedShares ?? 0) : (a.shares ?? 0);

      return s + parts;
    }, 0);

    fields.push({
      id: "allocations",
      label: "Répartition supports",
      type: "react",
      value: (
        <Box overflowX="auto">
          <Table size="sm" variant="striped" colorScheme="gray">
            <Thead>
              <Tr>
                <Th>ISIN</Th>
                <Th isNumeric>VL utilisée (€)</Th>
                <Th>Date VL</Th>
                <Th isNumeric>Nb parts</Th>
                <Th isNumeric>Montant (€)</Th>
                <Th isNumeric>%</Th>
              </Tr>
            </Thead>
            <Tbody>
              {entity.allocations.map((a, idx) => {
                const isPending = entity.status === "Pending";

                // Parts à afficher
                const parts = isPending
                  ? (a.estimatedShares ?? 0)
                  : (a.shares ?? 0);

                // VL à afficher
                const navToDisplay = isPending
                  ? (a.estimatedNav ?? 0)
                  : (a.navAtOperation ?? 0);

                return (
                  <Tr key={`${a.supportId}-${idx}`}>
                    {/* 🔗 Lien vers la fiche du support */}
                    <Td>
                      <Link
                        as="button"
                        color="blue.500"
                        onClick={() => {
                          const { setEntity, setEntityId } =
                            useFinancialSupportStore.getState();
                          // ⬅️ amorce le store avec l'id du support
                          setEntity({ id: a.supportId } as any);
                          setEntityId(0); // ⬅️ garantit le mode lecture seule
                          // ✅ utilise navigate si injecté, sinon fallback
                          if (navigate) {
                            navigate(
                              `/${ENDPOINTS.FINANCIALSUPPORTS}/${a.supportId}`,
                            );
                          } else {
                            window.location.href = `/${ENDPOINTS.FINANCIALSUPPORTS}/${a.supportId}`;
                          }
                        }}
                      >
                        {a.support?.isin ?? `Support #${a.supportId}`}
                      </Link>
                    </Td>

                    <Td isNumeric>{formatNumberFr(navToDisplay)}</Td>
                    <Td>
                      {isPending ? (
                        <i>En attente</i>
                      ) : a.navDateAtOperation ? (
                        new Date(a.navDateAtOperation).toLocaleDateString(
                          "fr-FR",
                        )
                      ) : (
                        "-"
                      )}
                    </Td>

                    {/* 🔹 Badge sur nombre de parts */}
                    <Td isNumeric>
                      <Badge colorScheme={isPending ? "yellow" : "orange"}>
                        {formatShares(parts)}
                      </Badge>
                    </Td>

                    <Td isNumeric>{formatEuro(a.amount ?? 0)}</Td>
                    <Td isNumeric>{a.percentage?.toFixed(2) ?? "0.00"} %</Td>
                  </Tr>
                );
              })}

              {entity.status === "Pending" && (
                <Tr>
                  <Td colSpan={6}>
                    <Badge colorScheme="yellow">
                      Parts estimées — en attente de valorisation (cours
                      inconnu)
                    </Badge>
                  </Td>
                </Tr>
              )}

              {/* Ligne de total */}
              <Tr fontWeight="bold">
                <Td>Total</Td>
                <Td></Td>
                <Td></Td>
                <Td isNumeric>
                  <Badge colorScheme="orange">{formatShares(totalParts)}</Badge>
                </Td>
                <Td isNumeric>{formatEuro(totalAmount)}</Td>
                <Td isNumeric>{totalPct.toFixed(2)} %</Td>
              </Tr>
            </Tbody>
          </Table>
        </Box>
      ),
      group: "💰 Supports",
    });
  }

  // --- Détails ---
  fields.push(...generateDetailsFieldsRead(entity.details));

  return fields.filter(Boolean) as FormProps["fields"];
};

// ------------------ ÉDITION ------------------
export const generateOperationFieldsEdit = (
  entityForm: OperationForm,
  action: Action,
  descriptions: Record<string, string> = {},
  setEntityForm?: (form: OperationForm) => void,
  contract?: Contract,
  selectedContractLabel?: string,
  setSelectedContractLabel?: (val: string) => void,
  logic?: {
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
  },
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

  // -------------------- Type d'opération dynamique --------------------
  const allTypes = Object.entries(operationLabels).map(([value, config]) => ({
    value,
    label: config.label,
  }));

  const filteredTypes = logic?.hasExistingOps
    ? allTypes.filter((t) => t.value !== "InitialPayment") // ❌ on retire InitialPayment
    : allTypes.filter((t) => t.value === "InitialPayment"); // ✅ uniquement InitialPayment

  fields.push({
    id: "type",
    label: "Type d'opération",
    type: "radio",
    value: entityForm.type,
    items: filteredTypes,
    group: "⚙️ Opération",
  });

  // -----------------------------------------------------------
  fields.push(
    {
      id: "operationDate",
      label: "Date",
      type: "datetime-local",
      value: entityForm.operationDate,
      group: "⚙️ Opération",
    },
    // {
    //   id: "amount",
    //   label: "Montant",
    //   type: "number",
    //   value: entityForm.amount ?? undefined,
    //   highlightBorder: true,
    //   onChange: (event) => {
    //     const target = event.target as HTMLInputElement;
    //     const val = Number(target.value) || 0;

    //     if (setEntityForm) {
    //       setEntityForm({
    //         ...entityForm,
    //         amount: val,
    //         withdrawalDetail: entityForm.withdrawalDetail
    //           ? {
    //               ...entityForm.withdrawalDetail,
    //               grossAmount: val, // ✅ asservi automatiquement
    //             }
    //           : entityForm.withdrawalDetail,
    //       });
    //     }
    //   },
    //   group: "⚙️ Opération",
    // },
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

  // --- Détails ---
  if (setEntityForm) {
    fields.push(...generateDetailsFieldsEdit(entityForm, setEntityForm));
  }

  return fields;
};
