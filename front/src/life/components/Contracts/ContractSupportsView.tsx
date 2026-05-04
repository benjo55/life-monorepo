import {
  Badge,
  Box,
  Table,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tr,
} from "@chakra-ui/react";

import { ContractFinancialSupport } from "../../entities/ContractFinancialSupport"; // ✅ entité globale
import { formatEuro } from "../../functions/functions";

interface Props {
  supports: ContractFinancialSupport[];
}

const ContractSupportsView: React.FC<Props> = ({ supports }) => {
  if (!supports || supports.length === 0) {
    return <Text color="gray.400">Aucun support</Text>;
  }

  return (
    <Box overflowX="auto">
      <Table size="sm" variant="striped" colorScheme="gray">
        <Thead>
          <Tr>
            <Th>ISIN</Th>
            <Th isNumeric>VL (€)</Th>
            <Th isNumeric>PRU (€)</Th>
            <Th isNumeric>Perf. (%)</Th>
            <Th isNumeric>Parts</Th>
            <Th isNumeric>Montant (€)</Th>
            <Th>Libellé</Th>
          </Tr>
        </Thead>
        <Tbody>
          {supports.map((s, idx) => {
            const vl = s.support?.lastValuationAmount ?? 0;
            const pru = s.pru ?? 0;
            const perf = pru > 0 ? ((vl - pru) / pru) * 100 : 0;

            return (
              <Tr key={s.id || `support-${idx}`}>
                <Td>{s.support?.isin ?? `#${s.supportId}`}</Td>
                <Td isNumeric>{vl.toFixed(4)}</Td>
                <Td isNumeric>{s.pru?.toFixed(5) ?? "-"}</Td>
                <Td isNumeric>
                  <Badge
                    colorScheme={
                      (s.performancePercent ?? 0) >= 0 ? "green" : "red"
                    }
                  >
                    {s.performancePercent?.toFixed(2)} %
                  </Badge>
                </Td>
                <Td isNumeric>{s.currentShares?.toFixed(5) ?? "-"}</Td>
                <Td isNumeric>{formatEuro(s.currentAmount ?? 0)}</Td>
                <Td isNumeric>{pru.toFixed(5)}</Td>
                <Td isNumeric>
                  <Badge
                    colorScheme={perf >= 0 ? "green" : "red"}
                    variant="subtle"
                  >
                    {perf.toFixed(2)} %
                  </Badge>
                </Td>
                <Td>{s.support?.label}</Td>
              </Tr>
            );
          })}
        </Tbody>
      </Table>
    </Box>
  );
};

export default ContractSupportsView;