import {
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  Box,
  Text,
  Badge,
  HStack,
} from "@chakra-ui/react";
import { dateFrench } from "../../../../common/functions/functions";
import { formatEuro, formatShares } from "../../../functions/functions";
import { InfoIcon } from "lucide-react";
import FinancialSupport from "../../../entities/FinancialSupport";
import FinancialSupportHover from "../../FinancialSupports/FinancialSupportHover";

interface Props {
  supports: any[];
  holdings: Record<number, any>;
  contract: any;
  colorMap: Record<string, string>;
  consolidatedSupports: any[];
}

const ContractSupportsTable = ({
  supports,
  holdings,
  contract,
  colorMap,
  consolidatedSupports,
}: Props) => {
  const sorted = [...supports].sort((a, b) =>
    (a.support?.isin ?? "").localeCompare(b.support?.isin ?? ""),
  );

  const isConsolidated = supports === consolidatedSupports;

  const getPartsTotalForSupport = (supportId: number) => {
    return (contract.compartments ?? [])
      .flatMap((c: any) => c.supports ?? [])
      .filter((x: any) => x.supportId === supportId)
      .reduce((sum: number, x: any) => sum + (x.currentShares ?? 0), 0);
  };

  const totalParts = sorted.reduce((sum, s) => sum + (s.currentShares ?? 0), 0);

  const totalInvested = sorted.reduce(
    (sum, s) => sum + (s.investedAmount ?? 0),
    0,
  );

  const totalCurrent = sorted.reduce(
    (sum, s) => sum + (s.currentAmount ?? 0),
    0,
  );

  return (
    <Table size="sm" variant="striped">
      <Thead>
        <Tr>
          <Th>Support</Th>
          <Th>ISIN</Th>
          <Th isNumeric>VL (€)</Th>
          <Th isNumeric>PRU</Th>
          <Th isNumeric>Perf</Th>
          <Th isNumeric>Parts</Th>
          <Th isNumeric>Investi</Th>
          <Th isNumeric>Valeur latente</Th>
        </Tr>
      </Thead>

      <Tbody>
        {sorted.map((s, idx) => {
          const vl = s.support?.lastValuationAmount ?? 0;
          const dateVL = s.support?.lastValuationDate;
          const pru = holdings[s.supportId]?.pru ?? 0;
          const perf = holdings[s.supportId]?.performancePercent ?? 0;
          const isin = s.support?.isin ?? `#${s.supportId}`;
          const color = colorMap[isin];
          const displayedParts = s.currentShares ?? 0;
          const c = colorMap[isin];

          let partsIndicator: React.ReactElement | null = null;

          if (isConsolidated) {
            const totalRealParts = getPartsTotalForSupport(s.supportId);
            const ok = Math.abs(totalRealParts - displayedParts) < 1e-6;

            partsIndicator = (
              <span
                style={{
                  color: ok ? "green" : "red",
                  marginLeft: "6px",
                  fontSize: "1.1rem",
                }}
              >
                ●
              </span>
            );
          }

          return (
            <Tr key={idx}>
              <Td>
                <HStack spacing={1} align="center">
                  <FinancialSupportHover
                    support={s.support as FinancialSupport}
                  >
                    <Text
                      fontSize="sm"
                      fontWeight="bold"
                      color={c} // 👈 même couleur que le badge
                    >
                      {s.support?.label}
                    </Text>
                  </FinancialSupportHover>
                  <FinancialSupportHover
                    support={s.support as FinancialSupport}
                  >
                    <InfoIcon color="gray.400" />
                  </FinancialSupportHover>
                </HStack>
              </Td>
              <Td>{isin}</Td>
              <Td isNumeric>
                <Box textAlign="right">
                  <Text fontWeight="medium">{formatEuro(vl)}</Text>
                  {dateVL && (
                    <Text fontSize="xs" color="gray.500">
                      {dateFrench(dateVL)}
                    </Text>
                  )}
                </Box>
              </Td>
              <Td isNumeric>{formatEuro(pru)}</Td>
              <Td isNumeric>
                <Badge colorScheme={perf > 0 ? "green" : "red"}>
                  {perf.toFixed(2)}%
                </Badge>
              </Td>
              <Td isNumeric>
                <HStack justify="flex-end" spacing={1}>
                  <Box
                    bg={color}
                    px={2}
                    py={1}
                    borderRadius="md"
                    color="white"
                    fontWeight="bold"
                  >
                    {formatShares(displayedParts)}
                  </Box>
                  {partsIndicator}
                </HStack>
              </Td>

              <Td isNumeric>{formatEuro(s.investedAmount)}</Td>

              <Td isNumeric>
                <Box
                  px={2}
                  py={1}
                  bg={color}
                  borderRadius="md"
                  color="white"
                  fontWeight="bold"
                >
                  {formatEuro(s.currentAmount ?? 0)}
                </Box>
              </Td>
            </Tr>
          );
        })}

        <Tr fontWeight="bold">
          <Td colSpan={5}>TOTAL</Td>
          <Td isNumeric>{formatShares(totalParts)}</Td>
          <Td isNumeric>{formatEuro(totalInvested)}</Td>
          <Td isNumeric>{formatEuro(totalCurrent)}</Td>
        </Tr>
      </Tbody>
    </Table>
  );
};

export default ContractSupportsTable;
