import {
  Box,
  Text,
  SimpleGrid,
  Stack,
  Badge,
  HStack,
  Button,
  Divider,
  useColorModeValue,
  Progress,
  Table,
  Tbody,
  Td,
  Th,
  Thead,
  Tr,
} from "@chakra-ui/react";
import { formatEuro } from "../../../functions/functions";

import Compartment from "../../../entities/Compartment";
import { ContractFinancialSupport } from "../../../entities/ContractFinancialSupport";
import { dateFrench } from "../../../common/functions/functions";
import { InfoIcon } from "lucide-react";
import FinancialSupportHover from "../../FinancialSupports/FinancialSupportHover";
import FinancialSupport from "../../../entities/FinancialSupport";

// ---------------- TYPES ----------------

type OperationType = "versement" | "rachat" | "arbitrage";

type Props = {
  compartments: Compartment[];
  onOperation: (type: OperationType, comp: Compartment) => void;
  colorMap: Record<string, string>;
};

// ---------------- UTILS ----------------

const getSupportsLabel = (count: number): string => {
  if (count === 0) return "Non investi";
  if (count === 1) return "1 SUPPORT";
  return `${count} SUPPORTS`;
};

// ---------------- COMPONENT ----------------

const ContractSituationCards = ({
  compartments,
  onOperation,
  colorMap,
}: Props) => {
  const cardBg = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.700");
  const textSecondary = useColorModeValue("gray.500", "gray.400");
  const subtleBg = useColorModeValue("gray.50", "gray.700");
  const hoverBorderColor = useColorModeValue("blue.300", "blue.500");

  if (!compartments?.length) {
    return <Text>Aucun compartiment</Text>;
  }

  return (
    <SimpleGrid columns={[1, 2, 2]} spacing={6}>
      {compartments.map((comp) => {
        const supports: ContractFinancialSupport[] = comp.supports ?? [];

        const invested = supports.reduce(
          (sum, s) => sum + (s.investedAmount ?? 0),
          0,
        );

        const current = supports.reduce(
          (sum, s) => sum + (s.currentAmount ?? 0),
          0,
        );

        const perf = current - invested;
        const perfPercent = invested > 0 ? (perf / invested) * 100 : 0;

        const perfColor = perf > 0 ? "green" : perf < 0 ? "red" : "gray";

        return (
          <Box
            key={comp.id}
            bg={cardBg}
            border="1px solid"
            borderColor={borderColor}
            borderRadius="2xl"
            p={5}
            transition="all 0.25s"
            _hover={{
              transform: "translateY(-3px)",
              shadow: "xl",
              borderColor: hoverBorderColor,
            }}
          >
            <Stack spacing={4}>
              {/* HEADER */}
              <HStack justify="space-between">
                <Text fontWeight="semibold" fontSize="lg">
                  {comp.label}
                </Text>

                <Badge
                  colorScheme={supports.length === 0 ? "gray" : "blue"}
                  variant={supports.length === 0 ? "subtle" : "solid"}
                >
                  {getSupportsLabel(supports.length)}
                </Badge>
              </HStack>

              {/* KPI */}
              <HStack justify="space-between" align="flex-start">
                <Box>
                  <Text fontSize="xs" color={textSecondary}>
                    Valeur
                  </Text>
                  <Text fontWeight="bold" fontSize="xl">
                    {formatEuro(current)}
                  </Text>
                </Box>

                <Box textAlign="right">
                  <Text fontSize="xs" color={textSecondary}>
                    Performance
                  </Text>

                  <Badge colorScheme={perfColor}>
                    {perf >= 0 ? "+" : ""}
                    {formatEuro(perf)} • {perfPercent.toFixed(1)}%
                  </Badge>
                </Box>
              </HStack>

              {/* BARRE VISUELLE PERF */}
              <Progress
                value={Math.min(Math.abs(perfPercent), 100)}
                size="xs"
                borderRadius="full"
                colorScheme={perf >= 0 ? "green" : "red"}
                bg={subtleBg}
              />

              <Divider />

              {/* SUPPORTS */}
              <Stack spacing={2}>
                {supports.length === 0 ? (
                  <Text fontSize="sm" color={textSecondary}>
                    Aucun support investi
                  </Text>
                ) : (
                  <Table size="sm" variant="simple">
                    <Thead>
                      <Tr>
                        <Th>Support</Th>
                        <Th>ISIN</Th>
                        <Th isNumeric>VL</Th>
                        <Th isNumeric>Parts</Th>
                        <Th isNumeric>Valeur</Th>
                      </Tr>
                    </Thead>

                    <Tbody>
                      {supports.map((s) => {
                        const label = s.support?.label ?? "N/A";
                        const isin = s.support?.isin ?? "-";
                        const vl = s.support?.lastValuationAmount ?? 0;
                        const dateVL = s.support?.lastValuationDate;
                        const parts = s.currentShares ?? 0;
                        const value = s.currentAmount ?? 0;
                        const c = colorMap[isin];

                        return (
                          <Tr key={s.supportId}>
                            <Td fontWeight="medium">
                              <HStack spacing={1} align="center">
                                <FinancialSupportHover
                                  support={s.support as FinancialSupport}
                                >
                                  <Text
                                    fontSize="sm"
                                    fontWeight="bold"
                                    color={c} // 👈 même couleur que le badge
                                  >
                                    {label}
                                  </Text>
                                </FinancialSupportHover>
                                <FinancialSupportHover
                                  support={s.support as FinancialSupport}
                                >
                                  <InfoIcon color="gray.400" />
                                </FinancialSupportHover>
                              </HStack>
                            </Td>

                            <Td fontSize="xs" color={textSecondary}>
                              {isin}
                            </Td>

                            <Td isNumeric>
                              <Box textAlign="right">
                                <Text fontWeight="medium">
                                  {formatEuro(vl)}
                                </Text>
                                {dateVL && (
                                  <Text fontSize="xs" color="gray.500">
                                    {dateFrench(dateVL)}
                                  </Text>
                                )}
                              </Box>
                            </Td>

                            <Td isNumeric>
                              {parts.toLocaleString("fr-FR", {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 4,
                              })}
                            </Td>

                            <Td isNumeric fontWeight="bold">
                              {formatEuro(value)}
                            </Td>
                          </Tr>
                        );
                      })}
                    </Tbody>
                  </Table>
                )}
              </Stack>

              {/* ACTIONS */}
              <HStack spacing={2} pt={2}>
                <Button
                  size="xs"
                  colorScheme="green"
                  variant="solid"
                  onClick={() => onOperation("versement", comp)}
                >
                  Verser
                </Button>

                <Button
                  size="xs"
                  colorScheme="orange"
                  variant="solid"
                  onClick={() => onOperation("rachat", comp)}
                >
                  Racheter (partiel)
                </Button>

                <Button
                  size="xs"
                  colorScheme="blue"
                  variant="solid"
                  onClick={() => onOperation("arbitrage", comp)}
                >
                  Arbitrer
                </Button>
              </HStack>
            </Stack>
          </Box>
        );
      })}
    </SimpleGrid>
  );
};

export default ContractSituationCards;
