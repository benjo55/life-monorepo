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
  useColorModeValue,
} from "@chakra-ui/react";
import { OperationForm } from "../../datas/dataOperations";
import Compartment from "../../entities/Compartment";
import Contract from "../../entities/Contract";
import Operation from "../../entities/Operation";
import SupportWithHoldings from "../../entities/SupportWithHoldings";
import { Action, baseLife, ENDPOINTS } from "../../services/constants";
import { useFinancialSupportStore } from "../../storeEntity";
import { RenderTypeahead } from "../../utils/helpers";
import {
  getOperationLabel,
  getOperationStatusLabel,
} from "../../utils/operationLabels";
import CurrencyMenu from "../Commons/Basic/CurrencyMenu";
import { FormProps } from "../Commons/interfaces";
import ContractSituationView from "../Contracts/ContractSituationView";
import OperationSupportsAllocator from "./OperationSupportsAllocator";
import {
  formatEuro,
  formatNumberFr,
  formatShares,
} from "../../functions/functions";

// ------------------ LECTURE ------------------
export const generateOperationFieldsRead = (
  entity: Operation,
  descriptions: Record<string, string> = {},
  contract?: Contract,
  compartment?: Compartment,
  navigate?: (path: string) => void // ✅ injection optionnelle depuis le parent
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
    ...(entity.compartmentId
      ? [
          {
            id: "compartmentId",
            label: "Compartiment",
            value: compartment
              ? compartment.label
              : `Compartiment #${entity.compartmentId}`,
            description: descriptions["CompartmentId"],
            group: "Opération",
          },
        ]
      : []),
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
      label: "Date",
      value: entity.operationDate,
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
      0
    );
    const totalPct = entity.allocations.reduce(
      (s, a) => s + (a.percentage ?? 0),
      0
    );
    const totalParts = entity.allocations.reduce((s, a) => {
      const isPending = entity.status === "Pending";
      const parts = isPending ? a.estimatedShares ?? 0 : a.shares ?? 0;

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
                  ? a.estimatedShares ?? 0
                  : a.shares ?? 0;

                // VL à afficher
                const navToDisplay = isPending
                  ? a.estimatedNav ?? 0
                  : a.navAtOperation ?? 0;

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
                              `/${ENDPOINTS.FINANCIALSUPPORTS}/${a.supportId}`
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
                          "fr-FR"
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

  // --- Détails dynamiques ---
  if (
    entity.type === "PartialWithdrawal" ||
    entity.type === "ScheduledWithdrawal" ||
    entity.type === "TotalWithdrawal"
  ) {
    fields.push(
      {
        id: "withdrawal.grossAmount",
        label: "Montant brut",
        value: formatEuro(entity.withdrawalDetail?.grossAmount),
        group: "📄 Rachat",
      },
      {
        id: "withdrawal.isScheduled",
        label: "Planifié ?",
        value: entity.withdrawalDetail?.isScheduled ? "Oui" : "Non",
        group: "📄 Rachat",
      },
      {
        id: "withdrawal.frequency",
        label: "Fréquence",
        value: entity.withdrawalDetail?.frequency ?? "-",
        group: "📄 Rachat",
      }
    );
  }

  if (entity.type === "Arbitrage") {
    fields.push(
      {
        id: "arbitrage.fromSupportId",
        label: "Support origine",
        value: entity.arbitrageDetail?.fromSupportId,
        group: "📄 Arbitrage",
      },
      {
        id: "arbitrage.toSupportId",
        label: "Support destination",
        value: entity.arbitrageDetail?.toSupportId,
        group: "📄 Arbitrage",
      },
      {
        id: "arbitrage.percentage",
        label: "Pourcentage",
        value: entity.arbitrageDetail?.percentage,
        group: "📄 Arbitrage",
      }
    );
  }

  if (entity.type === "Advance") {
    fields.push(
      {
        id: "advance.amount",
        label: "Montant",
        value: entity.advanceDetail?.amount,
        group: "📄 Avance",
      },
      {
        id: "advance.interestRate",
        label: "Taux d'intérêt",
        value: entity.advanceDetail?.interestRate,
        group: "📄 Avance",
      },
      {
        id: "advance.maturityDate",
        label: "Échéance",
        value: entity.advanceDetail?.maturityDate,
        group: "📄 Avance",
      }
    );
  }

  if (
    entity.type === "InitialPayment" ||
    entity.type === "ScheduledPayment" ||
    entity.type === "FreePayment"
  ) {
    fields.push(
      {
        id: "payment.paymentMethod",
        label: "Méthode de paiement",
        value: entity.paymentDetail?.paymentMethod,
        group: "📄 Paiement",
      },
      {
        id: "payment.amount",
        label: "Montant payé",
        value: formatEuro(entity.paymentDetail?.amount) || "-",
        group: "📄 Paiement",
      },
      {
        id: "payment.frequency",
        label: "Fréquence",
        value: entity.paymentDetail?.frequency ?? "-",
        group: "📄 Paiement",
      }
    );
  }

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
      amount?: number;
      percentage?: number;
      shares?: number;
    }[];
    setAllocations: React.Dispatch<
      React.SetStateAction<
        {
          supportId: number;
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
      m: "bySupport" | "byCompartment" | "byPercentage"
    ) => void;
  }
): FormProps["fields"] => {
  const {
    mode,
    setMode,
    allocations,
    setAllocations,
    availableSupports = [],
    onBelowMinChange,
    withdrawalMode,
    setWithdrawalMode,
  } = logic ?? {
    mode: "percentage",
    setMode: () => {},
    allocations: [],
    setAllocations: () => {},
    availableSupports: [],
    onBelowMinChange: undefined,
    withdrawalMode: "bySupport",
    setWithdrawalMode: () => {},
  };

  const onCompartmentChange = (compartmentId: number | null) => {
    if (!setEntityForm) return;

    setEntityForm({
      ...entityForm,
      compartmentId,
    });
  };

  const typeMap: Record<string, string> = {
    "Versement initial": "InitialPayment",
    "Versement programmé": "ScheduledPayment",
    "Versement libre": "FreePayment",
    "Rachat partiel": "PartialWithdrawal",
    "Rachat programmé": "ScheduledWithdrawal",
    "Rachat total": "TotalWithdrawal",
    Arbitrage: "Arbitrage",
    Avance: "Advance",
    Succession: "Succession",
    Donation: "Donation",
    "Modification bénéficiaire": "BeneficiaryChange",
    Nantissement: "Pledge",
    "Conversion en rente": "ConversionToAnnuity",
  };

  // const statusMap: Record<string, string> = {
  //   "En attente": "Pending",
  //   Exécutée: "Executed",
  //   Annulée: "Cancelled",
  //   Échouée: "Failed",
  // };

  const frequencyOptions = [
    "Hebdomadaire",
    "Bi-mensuelle",
    "Mensuelle",
    "Trimestrielle",
    "Semestrielle",
    "Annuelle",
  ];

  const isWithdrawal =
    entityForm.type === "PartialWithdrawal" ||
    entityForm.type === "ScheduledWithdrawal" ||
    entityForm.type === "TotalWithdrawal";

  const hideCompartmentField =
    isWithdrawal && logic?.withdrawalMode === "byCompartment";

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
            compartmentId: 0,
          });
        }
        setSelectedContractLabel?.(
          `${item.contractNumber} - ${item.contractLabel}${
            item.person
              ? ` (${item.person.firstName} ${item.person.lastName})`
              : ""
          }`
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

    ...(contract?.compartments?.length && !hideCompartmentField
      ? [
          {
            id: "compartmentId",
            label: "Compartiment",
            type: "select",
            placeholder: "Choisir un compartiment",
            items: contract.compartments.map((c: Compartment) => ({
              label: c.isDefault ? `${c.label} (Global)` : c.label,
              value: c.id,
            })),
            valueType: "number",
            value:
              entityForm.compartmentId !== undefined
                ? String(entityForm.compartmentId)
                : String(
                    contract.compartments.find((c) => c.isDefault)?.id ?? 0
                  ),
            description: descriptions["CompartmentId"],
            group: "📂 Compartiment",
          } as FormProps["fields"][number],
        ]
      : []),
  ];

  // -------------------- Type d'opération dynamique --------------------
  const allTypes = Object.entries(typeMap).map(([fr, en]) => ({
    value: en,
    label: fr,
  }));

  const filteredTypes = logic?.hasExistingOps
    ? allTypes // ✅ toutes les opérations disponibles
    : allTypes.filter((t) => t.value === "InitialPayment"); // 🚫 seulement versement initial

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
    {
      id: "amount",
      label: "Montant",
      type: "number",
      value: entityForm.amount ?? undefined,
      highlightBorder: true,
      onChange: (event) => {
        const target = event.target as HTMLInputElement;
        const val = Number(target.value) || 0;

        if (setEntityForm) {
          setEntityForm({
            ...entityForm,
            amount: val,
            withdrawalDetail: entityForm.withdrawalDetail
              ? {
                  ...entityForm.withdrawalDetail,
                  grossAmount: val, // ✅ asservi automatiquement
                }
              : entityForm.withdrawalDetail,
          });
        }
      },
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
      value: (() => {
        return (
          <OperationSupportsAllocator
            mode={mode}
            setMode={setMode}
            allocations={allocations}
            setAllocations={setAllocations}
            operationAmount={entityForm.amount ?? 0}
            availableSupports={availableSupports}
            operationType={entityForm.type}
            contractCurrentValue={contract?.currentValue ?? 0}
            allowNewSupports={
              entityForm.type === "InitialPayment" ||
              entityForm.type === "ScheduledPayment" ||
              entityForm.type === "FreePayment"
            }
            contract={contract}
            onBelowMinChange={onBelowMinChange}
            withdrawalMode={withdrawalMode}
            setWithdrawalMode={setWithdrawalMode}
            onCompartmentChange={onCompartmentChange}
          />
        );
      })(),
      group: "💰 Supports",
    }
  );

  // --- Détails Retraits ---
  if (
    entityForm.type === "PartialWithdrawal" ||
    entityForm.type === "ScheduledWithdrawal" ||
    entityForm.type === "TotalWithdrawal"
  ) {
    fields.push(
      {
        id: "withdrawalDetail.grossAmount",
        label: "Montant brut",
        type: "number",
        value: entityForm.withdrawalDetail?.grossAmount,
        group: "📄 Détail rachat",
      },
      {
        id: "withdrawalDetail.isScheduled",
        label: "Planifié ?",
        type: "checkbox",
        value: entityForm.withdrawalDetail?.isScheduled,
        readonly: true,
        group: "📄 Détail rachat",
      }
    );

    if (entityForm.type === "ScheduledWithdrawal") {
      fields.push(
        {
          id: "withdrawalDetail.startDate",
          label: "Date de début",
          type: "datetime-local",
          value: entityForm.withdrawalDetail?.startDate,
          group: "📄 Détail rachat",
        },
        {
          id: "withdrawalDetail.frequency",
          label: "Fréquence",
          type: "select",
          value: entityForm.withdrawalDetail?.frequency,
          items: frequencyOptions,
          group: "📄 Détail rachat",
        }
      );
    }
  }

  // --- Arbitrage ---
  if (entityForm.type === "Arbitrage") {
    fields.push(
      {
        id: "arbitrageDetail.fromSupportId",
        label: "Support origine",
        type: "number",
        value: entityForm.arbitrageDetail?.fromSupportId,
        group: "📄 Détail arbitrage",
      },
      {
        id: "arbitrageDetail.toSupportId",
        label: "Support destination",
        type: "number",
        value: entityForm.arbitrageDetail?.toSupportId,
        group: "📄 Détail arbitrage",
      },
      {
        id: "arbitrageDetail.percentage",
        label: "Pourcentage",
        type: "number",
        value: entityForm.arbitrageDetail?.percentage,
        group: "📄 Détail arbitrage",
      }
    );
  }

  // --- Avance ---
  if (entityForm.type === "Advance") {
    fields.push(
      {
        id: "advanceDetail.amount",
        label: "Montant avance",
        type: "number",
        value: entityForm.advanceDetail?.amount,
        group: "📄 Détail avance",
      },
      {
        id: "advanceDetail.interestRate",
        label: "Taux d'intérêt",
        type: "number",
        value: entityForm.advanceDetail?.interestRate,
        group: "📄 Détail avance",
      },
      {
        id: "advanceDetail.maturityDate",
        label: "Échéance",
        type: "datetime-local",
        value: entityForm.advanceDetail?.maturityDate,
        group: "📄 Détail avance",
      }
    );
  }

  // --- Paiements ---
  if (
    entityForm.type === "InitialPayment" ||
    entityForm.type === "ScheduledPayment" ||
    entityForm.type === "FreePayment"
  ) {
    if (!entityForm.paymentDetail && setEntityForm) {
      setEntityForm({
        ...entityForm,
        paymentDetail: {
          paymentMethod: "Virement", // valeur par défaut
          amount: entityForm.amount ?? 0,
        },
      });
    }
    fields.push(
      {
        id: "paymentDetail.paymentMethod",
        label: "Méthode de paiement",
        type: "radio",
        value: entityForm.paymentDetail?.paymentMethod ?? "Virement",
        items: [
          { value: "Virement", label: "Virement" },
          { value: "Prélèvement", label: "Prélèvement" },
          { value: "Carte Bancaire", label: "Carte Bancaire" },
          { value: "Chèque", label: "Chèque" },
        ],
        onChangeRadio: (val: string) => {
          if (setEntityForm) {
            setEntityForm({
              ...entityForm,
              paymentDetail: {
                ...(entityForm.paymentDetail ?? {}),
                paymentMethod: val,
                amount: entityForm.amount ?? 0, // ✅ synchronisation auto
              },
            });
          }
        },
        group: "📄 Détail paiement",
      },
      {
        id: "paymentDetail.amount",
        label: "Montant payé",
        type: "react",
        value: (
          <Box
            borderWidth="1px"
            borderRadius="md"
            px={3}
            py={1}
            bg={useColorModeValue("gray.50", "gray.700")}
            color={useColorModeValue("gray.800", "gray.100")}
            fontWeight="bold"
            textAlign="right"
            w="150px"
          >
            {(() => {
              const amount = entityForm.amount ?? 0;
              // ✅ met à jour paymentDetail.amount à chaque rendu
              // if (
              //   setEntityForm &&
              //   (entityForm.paymentDetail?.amount ?? 0) !== amount
              // ) {
              //   setEntityForm({
              //     ...entityForm,
              //     paymentDetail: {
              //       ...(entityForm.paymentDetail ?? {}),
              //       amount, // copie dans le détail
              //     },
              //   });
              // }
              return amount.toLocaleString("fr-FR", {
                style: "currency",
                currency: entityForm.currency || "EUR",
              });
            })()}
          </Box>
        ),
        group: "📄 Détail paiement",
      }
    );
  }

  return fields;
};