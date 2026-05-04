import {
  Badge,
  Box,
  Heading,
  HStack,
  Icon,
  Table,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tr,
} from "@chakra-ui/react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { dateFrench } from "../../../common/functions/functions";
import Operation from "../../entities/Operation";
import { formatEuro } from "../../functions/functions";
import useEntities from "../../hooks/useEntities";
import { ENDPOINTS } from "../../services/constants";
import {
  getOperationLabel,
  getOperationSign,
  getOperationStatusLabel,
} from "../../utils/operationLabels";

interface Props {
  contractId: number;

  // 🆕 Agrégats UX
  paidExecuted?: number;
  paidPending?: number;
  withdrawnExecuted?: number;
  withdrawnPending?: number;

  performancePercent?: number;
  netInvested?: number;
  initialPremium?: number;
}

const SectionHeader = ({
  title,
  executed = 0,
  pending = 0,
  executedColor,
}: {
  title: string;
  executed?: number;
  pending?: number;
  executedColor: string;
}) => (
  <Box mb={3}>
    <Heading size="md" mb={1}>
      {title}
    </Heading>

    <HStack spacing={4} fontSize="sm">
      <Text color={executedColor} fontWeight="medium">
        {formatEuro(executed)} exécutés
      </Text>

      {pending > 0 && (
        <Text color="yellow.300" fontWeight="medium">
          {formatEuro(pending)} en attente
        </Text>
      )}
    </HStack>
  </Box>
);

const ContractOperationsSituation = ({
  contractId,
  paidExecuted = 0,
  paidPending = 0,
  withdrawnExecuted = 0,
  withdrawnPending = 0,
}: Props) => {
  const { data: operations = [] } = useEntities<Operation>({
    endpoint: `${ENDPOINTS.CONTRACTS}/${contractId}/operations`,
    enabled: contractId > 0,
    queryKey: ["contract-operations", contractId],
  });

  const versements = operations.filter((o) =>
    ["InitialPayment", "ScheduledPayment", "FreePayment"].includes(o.type),
  );

  const rachats = operations.filter((o) =>
    ["PartialWithdrawal", "ScheduledWithdrawal", "TotalWithdrawal"].includes(
      o.type,
    ),
  );

  const arbitrages = operations.filter((o) => o.type === "Arbitrage");

  const frais = operations.filter((o) =>
    ["ManagementFee", "OperationFee"].includes(o.type),
  );

  const renderTable = (rows: Operation[]) => (
    <Table size="sm" variant="striped">
      <Thead>
        <Tr>
          <Th>Date d'effet</Th>
          <Th>Date exécution</Th>
          <Th>Type</Th>
          <Th>Statut</Th>
          <Th isNumeric>Montant</Th>
        </Tr>
      </Thead>
      <Tbody>
        {rows.map((o) => {
          const sign = getOperationSign(o.type);
          const label = getOperationLabel(o.type);
          const status = getOperationStatusLabel(o.status);

          const color =
            sign > 0 ? "green.400" : sign < 0 ? "red.400" : "gray.400";
          const IconComp =
            sign > 0 ? ArrowUpRight : sign < 0 ? ArrowDownRight : Minus;

          return (
            <Tr key={o.id}>
              <td>{dateFrench(o.operationDate)}</td>
              <td>
                {o.executionDate ? (
                  dateFrench(o.executionDate)
                ) : (
                  <span style={{ color: "orange" }}>En attente</span>
                )}
              </td>

              <Td>
                <HStack spacing={2}>
                  <Icon as={IconComp} color={color} />
                  <Text>{label}</Text>
                </HStack>
              </Td>

              <Td>
                <Badge
                  colorScheme={
                    status === "Exécutée"
                      ? "green"
                      : status === "En attente"
                        ? "yellow"
                        : status === "Annulée"
                          ? "gray"
                          : status === "Échouée"
                            ? "red"
                            : "blue"
                  }
                >
                  {status}
                </Badge>
              </Td>

              <Td isNumeric>
                <Text color={color} fontWeight="medium">
                  {sign < 0 ? "−" : ""}
                  {formatEuro(Math.abs(o.amount ?? 0))}
                </Text>
              </Td>
            </Tr>
          );
        })}
      </Tbody>
    </Table>
  );

  return (
    <Box>
      {/* Versements */}
      <SectionHeader
        title="Versements"
        executed={paidExecuted}
        pending={paidPending}
        executedColor="green.300"
      />
      {renderTable(versements)}

      {/* Rachats */}
      <SectionHeader
        title="Rachats"
        executed={withdrawnExecuted}
        pending={withdrawnPending}
        executedColor="red.300"
      />
      {renderTable(rachats)}

      {/* Arbitrages */}
      <Box mt={6}>
        <Heading size="md" mb={2}>
          Arbitrages
        </Heading>
        {renderTable(arbitrages)}
      </Box>

      {/* Frais */}
      <Box mt={6}>
        <Heading size="md" mb={2}>
          Frais
        </Heading>
        {renderTable(frais)}
      </Box>
    </Box>
  );
};

export default ContractOperationsSituation;
