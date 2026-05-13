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
import Contract from "../../entities/Contract";
import Operation from "../../entities/Operation";
import {
  formatDateTimeFr,
  formatEuro,
  formatNumberFr,
  formatShares,
} from "../../functions/functions";
import { ENDPOINTS } from "../../services/constants";
import { useFinancialSupportStore } from "../../storeEntity";
import {
  getOperationLabel,
  getOperationStatusLabel,
} from "../../utils/operationLabels";
import { FormProps } from "../Commons/interfaces";
import { generateDetailsFieldsRead } from "./OperationDetailsFields";

export const generateOperationFieldsRead = (
  entity: Operation,
  descriptions: Record<string, string> = {},
  contract?: Contract,
  navigate?: (path: string) => void,
): FormProps["fields"] => {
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
                const parts = isPending
                  ? (a.estimatedShares ?? 0)
                  : (a.shares ?? 0);
                const navToDisplay = isPending
                  ? (a.estimatedNav ?? 0)
                  : (a.navAtOperation ?? 0);

                return (
                  <Tr key={`${a.supportId}-${idx}`}>
                    <Td>
                      <Link
                        as="button"
                        color="blue.500"
                        onClick={() => {
                          const { setEntity, setEntityId } =
                            useFinancialSupportStore.getState();
                          setEntity({ id: a.supportId } as Parameters<
                            typeof setEntity
                          >[0]);
                          setEntityId(0);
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

  fields.push(...generateDetailsFieldsRead(entity.details));

  return fields.filter(Boolean) as FormProps["fields"];
};
