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
import { dateFrench } from "../../../common/functions/functions";
import { formatEuro, formatShares } from "../../../functions/functions";
import { InfoIcon } from "lucide-react";
import FinancialSupport from "../../../entities/FinancialSupport";
import FinancialSupportHover from "../../FinancialSupports/FinancialSupportHover";
import { ContractFinancialSupport } from "../../../entities/ContractFinancialSupport";
import Contract from "../../../entities/Contract";
import {
  MANAGEMENT_FEE_FREQUENCY_LABELS,
  MANAGEMENT_FEE_POSTING_MODE_LABELS,
  MANAGEMENT_FEE_PRORATA_LABELS,
} from "../../../entities/enums/managementFeePolicy";

interface HoldingData {
  pru?: number;
  performancePercent?: number;
  [key: string]: unknown;
}

interface Props {
  supports: ContractFinancialSupport[];
  holdings: Record<number, HoldingData>;
  contract: Contract;
  colorMap: Record<string, string>;
  consolidatedSupports: ContractFinancialSupport[];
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
      .flatMap((c) => c.supports ?? [])
      .filter((x) => x.supportId === supportId)
      .reduce((sum: number, x) => sum + (x.currentShares ?? 0), 0);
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

  const feeSourceLabels: Record<string, string> = {
    SupportOverride: "Override support",
    ProductPolicy: "Produit",
    LegacyContract: "Contrat legacy",
  };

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
          <Th>Frais résolus</Th>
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
          const hasResolvedFee =
            typeof s.resolvedManagementFeeRate === "number" &&
            s.resolvedManagementFeeRate > 0;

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

              <Td>
                {hasResolvedFee ? (
                  <Box>
                    <HStack spacing={2} mb={1} wrap="wrap">
                      <Badge colorScheme="blue">
                        {(s.resolvedManagementFeeRate ?? 0).toFixed(3)}%
                      </Badge>
                      <Badge variant="outline" colorScheme="gray">
                        {feeSourceLabels[s.resolvedManagementFeeSource ?? ""] ??
                          s.resolvedManagementFeeSource ??
                          "-"}
                      </Badge>
                    </HStack>
                    <Text fontSize="xs" color="gray.600">
                      {s.resolvedManagementFeeFrequency
                        ? MANAGEMENT_FEE_FREQUENCY_LABELS[
                            s.resolvedManagementFeeFrequency
                          ]
                        : "-"}{" "}
                      /{" "}
                      {s.resolvedManagementFeeProrataMethod
                        ? MANAGEMENT_FEE_PRORATA_LABELS[
                            s.resolvedManagementFeeProrataMethod
                          ]
                        : "-"}{" "}
                      /{" "}
                      {s.resolvedManagementFeePostingMode
                        ? MANAGEMENT_FEE_POSTING_MODE_LABELS[
                            s.resolvedManagementFeePostingMode
                          ]
                        : "-"}
                    </Text>
                    {s.resolvedManagementFeeEffectiveDate && (
                      <Text fontSize="xs" color="gray.500">
                        Effet {dateFrench(s.resolvedManagementFeeEffectiveDate)}
                      </Text>
                    )}
                  </Box>
                ) : (
                  <Badge variant="subtle" colorScheme="gray">
                    Aucune règle
                  </Badge>
                )}
              </Td>
            </Tr>
          );
        })}

        <Tr fontWeight="bold">
          <Td colSpan={5}>TOTAL</Td>
          <Td isNumeric>{formatShares(totalParts)}</Td>
          <Td isNumeric>{formatEuro(totalInvested)}</Td>
          <Td isNumeric>{formatEuro(totalCurrent)}</Td>
          <Td />
        </Tr>
      </Tbody>
    </Table>
  );
};

export default ContractSupportsTable;
