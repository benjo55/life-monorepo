import {
  Badge,
  Box,
  Text,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
} from "@chakra-ui/react";
import { EnrichedWithdrawalAllocation } from "./useWithdrawalDistribution";
import {
  formatNumberFr,
  formatPercent,
  formatShares,
} from "../../../../functions/functions";

interface Props {
  supports: EnrichedWithdrawalAllocation[];
  requestedAmount: number;
  contractCurrentValue: number;
}

const WithdrawalTable: React.FC<Props> = ({
  supports,
  requestedAmount,
  contractCurrentValue,
}) => {
  const totalBefore = supports.reduce((sum, s) => sum + s.beforeAmount, 0);
  const totalAfter = supports.reduce((sum, s) => sum + s.afterAmount, 0);
  const totalWithdrawal = totalBefore - totalAfter;

  // 🔥 NOUVEAU : poids du bloc dans le contrat
  const compartmentWeight =
    contractCurrentValue > 0 ? totalBefore / contractCurrentValue : 0;

  return (
    <Box>
      {/* 🔹 Résumé */}
      <Box
        mb={4}
        p={3}
        bg="gray.50"
        borderRadius="md"
        display="flex"
        justifyContent="space-between"
      >
        <Box>
          <Text fontWeight="bold">
            Retrait demandé :{" "}
            {formatNumberFr(requestedAmount, { min: 2, max: 2 })} €
          </Text>

          <Text>
            Retrait simulé :{" "}
            <b>{formatNumberFr(totalWithdrawal, { min: 2, max: 2 })} €</b>
          </Text>
        </Box>

        {/* 🔥 Badge corrigé */}
        <Badge colorScheme="blue" fontSize="md" p={2}>
          {formatPercent(compartmentWeight, false)}
        </Badge>
      </Box>

      <Table size="sm" variant="simple">
        <Thead bg="gray.100">
          <Tr>
            <Th>ISIN</Th>
            <Th>Libellé</Th>
            <Th>VL</Th>
            <Th>PRU</Th>
            <Th>Perf</Th>
            <Th isNumeric>Parts AV</Th>
            <Th isNumeric>€ AV</Th>
            <Th isNumeric>€ Retrait</Th>
            <Th isNumeric>Parts AP</Th>
            <Th isNumeric>€ AP</Th>
          </Tr>
        </Thead>

        <Tbody>
          {supports.map((s) => {
            const withdrawal = s.beforeAmount - s.afterAmount;

            return (
              <Tr key={`${s.compartmentId ?? 0}-${s.supportId}`}>
                <Td>{s.isin}</Td>
                <Td>{s.supportLabel}</Td>

                <Td>
                  {formatNumberFr(s.vl, { min: 2, max: 4 })}
                  <Text fontSize="xs">
                    {s.vlDate
                      ? new Date(s.vlDate).toLocaleDateString("fr-FR")
                      : ""}
                  </Text>
                </Td>

                <Td>
                  {s.pru != null
                    ? formatNumberFr(s.pru, { min: 2, max: 4 })
                    : "–"}
                </Td>

                <Td color={(s.performance ?? 0) >= 0 ? "green.600" : "red.600"}>
                  {formatPercent(s.performance ?? 0, false)}
                </Td>

                <Td isNumeric>{formatShares(s.beforeShares)}</Td>

                <Td isNumeric>
                  {formatNumberFr(s.beforeAmount, { min: 2, max: 2 })} €
                </Td>

                <Td isNumeric fontWeight="bold" color="red.600">
                  {formatNumberFr(withdrawal, { min: 2, max: 2 })} €
                </Td>

                <Td isNumeric>{formatShares(s.afterShares)}</Td>

                <Td isNumeric fontWeight="bold" color="green.600">
                  {formatNumberFr(s.afterAmount, { min: 2, max: 2 })} €
                </Td>
              </Tr>
            );
          })}

          {/* TOTAL */}
          <Tr bg="gray.50" fontWeight="bold">
            <Td colSpan={6}>TOTAL</Td>

            <Td isNumeric>
              {formatNumberFr(totalBefore, { min: 2, max: 2 })} €
            </Td>

            <Td isNumeric color="red.600">
              {formatNumberFr(totalWithdrawal, { min: 2, max: 2 })} €
            </Td>

            <Td />

            <Td isNumeric>
              {formatNumberFr(totalAfter, { min: 2, max: 2 })} €
            </Td>
          </Tr>
        </Tbody>
      </Table>
    </Box>
  );
};

export default WithdrawalTable;
