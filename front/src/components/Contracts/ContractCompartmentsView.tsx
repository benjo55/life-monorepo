import {
  Accordion,
  AccordionButton,
  AccordionIcon,
  AccordionItem,
  AccordionPanel,
  Badge,
  Box,
  HStack,
  Table,
  Tbody,
  Td,
  Th,
  Thead,
  Tr,
  Text,
  useColorModeValue,
} from "@chakra-ui/react";

import Compartment from "../../entities/Compartment";
import { formatEuro, formatShares } from "../../functions/functions";

interface Props {
  compartments: Compartment[];
}

const ContractCompartmentsView: React.FC<Props> = ({ compartments }) => {
  const bgGlobal = useColorModeValue("blue.50", "blue.900");
  const bgNormal = useColorModeValue("whiteAlpha.50", "gray.700");

  if (!compartments || compartments.length === 0) {
    return <Text color="gray.400">Aucun compartiment</Text>;
  }

  // ✅ Tri : global d'abord, puis les autres par label
  const sortedCompartments = [...compartments].sort((a, b) => {
    const aIsGlobal =
      Boolean(a.isDefault) || a.label?.toLowerCase() === "global";
    const bIsGlobal =
      Boolean(b.isDefault) || b.label?.toLowerCase() === "global";

    if (aIsGlobal && !bIsGlobal) return -1;
    if (bIsGlobal && !aIsGlobal) return 1;
    return (a.label || "").localeCompare(b.label || "");
  });

  const totalContractValue = sortedCompartments.reduce(
    (sum, c) => sum + (c.currentValue ?? 0),
    0,
  );

  return (
    <Accordion allowToggle>
      {sortedCompartments.map((c, index) => {
        const isGlobal =
          Boolean(c.isDefault) || c.label?.toLowerCase() === "global";

        return (
          <AccordionItem
            key={c.id || `comp-${index}`}
            bg={isGlobal ? bgGlobal : bgNormal}
            borderRadius="md"
            borderWidth="1px"
            mb={2}
          >
            <h2>
              <AccordionButton>
                <HStack flex="1" justify="space-between" wrap="wrap">
                  <HStack>
                    <Text fontWeight="bold" fontSize="md">
                      {isGlobal ? "🌐 Global" : `🗂 ${c.label}`}
                    </Text>
                    {isGlobal && (
                      <Badge colorScheme="blue" variant="solid">
                        🔒 Global
                      </Badge>
                    )}
                  </HStack>

                  <Badge colorScheme={isGlobal ? "blue" : "purple"}>
                    {c.managementMode || "Standard"}
                  </Badge>
                  {c.currentValue && c.currentValue > 0 ? (
                    <Badge colorScheme="purple">
                      {formatEuro(c.currentValue)}
                      {totalContractValue > 0 && (
                        <>
                          {" "}
                          •{" "}
                          {(
                            (c.currentValue / totalContractValue) *
                            100
                          ).toFixed(1)}{" "}
                          %
                        </>
                      )}
                    </Badge>
                  ) : (
                    <Badge colorScheme="gray">Non valorisé</Badge>
                  )}
                </HStack>
                <AccordionIcon />
              </AccordionButton>
            </h2>

            <AccordionPanel pb={4}>
              {c.supports?.length ? (
                <Box pl={2} overflowX="auto">
                  <Table size="sm" variant="striped" colorScheme="gray">
                    <Thead>
                      <Tr>
                        <Th>ISIN</Th>
                        <Th>Libellé</Th>
                        <Th isNumeric>VL (€)</Th>
                        <Th isNumeric>Parts</Th>
                        <Th isNumeric>Montant (€)</Th>
                      </Tr>
                    </Thead>
                    <Tbody>
                      {c.supports.map((s, idx) => {
                        const vl = s.support?.lastValuationAmount ?? 0;
                        return (
                          <Tr key={s.id || `support-${c.id}-${idx}`}>
                            <Td>{s.support?.isin ?? `#${s.supportId}`}</Td>
                            <Td>{s.support?.label ?? "-"}</Td>
                            <Td isNumeric>{vl > 0 ? formatEuro(vl) : "–"}</Td>
                            <Td isNumeric>
                              {s.currentShares !== undefined
                                ? formatShares(s.currentShares)
                                : "–"}
                            </Td>
                            <Td isNumeric>{formatEuro(s.currentAmount)}</Td>
                          </Tr>
                        );
                      })}
                    </Tbody>
                  </Table>
                </Box>
              ) : (
                <Text color="gray.400">Aucun support dans ce compartiment</Text>
              )}
            </AccordionPanel>
          </AccordionItem>
        );
      })}
    </Accordion>
  );
};

export default ContractCompartmentsView;
