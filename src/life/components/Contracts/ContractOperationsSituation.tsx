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
  currentValue: number;
  totalPayments?: number;
  totalWithdrawals?: number;
  performancePercent?: number;
  netInvested?: number;
  initialPremium?: number;
}

/**
 * Affiche les opérations du contrat et les indicateurs agrégés (versements, retraits, net investi, valeur, etc.)
 */
const ContractOperationsSituation = ({ contractId }: Props) => {
  // --- Récupération des opérations liées au contrat
  const { data: operations = [] } = useEntities<Operation>({
    endpoint: `${ENDPOINTS.CONTRACTS}/${contractId}/operations`,
    enabled: contractId > 0,
    queryKey: ["contract-operations", contractId],
  });

  // --- Regroupement par type (uniquement pour affichage)
  const versements = operations.filter((o) =>
    ["InitialPayment", "ScheduledPayment", "FreePayment"].includes(o.type)
  );
  const rachats = operations.filter((o) =>
    ["PartialWithdrawal", "ScheduledWithdrawal", "TotalWithdrawal"].includes(
      o.type
    )
  );
  const frais = operations.filter((o) =>
    ["ManagementFee", "OperationFee"].includes(o.type)
  );

  // --- Rendu d’un tableau par catégorie
  const renderTable = (title: string, rows: Operation[]) => (
    <Box mb={6}>
      <Heading size="sm" mb={2}>
        {title}
      </Heading>
      <Table size="sm" variant="striped">
        <Thead>
          <Tr>
            <Th>Date</Th>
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
                <Td>{dateFrench(o.operationDate)}</Td>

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
    </Box>
  );

  // --- Rendu principal
  return (
    <Box>
      {/* 🔹 Tables détaillées */}
      {renderTable("Versements", versements)}
      {renderTable("Rachats", rachats)}
      {renderTable("Frais", frais)}
    </Box>
  );
};

export default ContractOperationsSituation;