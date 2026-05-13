// ContractOperationsChart.tsx
import {
  Box,
  Heading,
  Button,
  Collapse,
  Text,
  useColorMode,
} from "@chakra-ui/react";
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  Legend,
  Cell,
  ReferenceLine,
} from "recharts";
import { useState, useMemo } from "react";
import { useContractStore } from "../../storeEntity";
import { useOperationsByContract } from "./useOperationsByContract";
import { dateFrench } from "../../common/functions/functions";
import {
  getOperationLabel,
  getOperationSign,
} from "../../utils/operationLabels";

const ContractOperationsChart = () => {
  const { entity: contract } = useContractStore();
  const { data: operations = [] } = useOperationsByContract(contract?.id ?? 0);
  const [isOpen, setIsOpen] = useState(true);

  console.log("📦 Raw operations", operations);

  // 🧮 Prépare les données triées + cumulées
  const data = useMemo(() => {
    if (!operations || operations.length === 0) return [];

    let cumulative = 0;

    // ⚙️ Sécurise les dates et montants
    return operations
      .filter((op) => op.amount != null && op.operationDate != null)
      .sort(
        (a, b) =>
          new Date(a.operationDate).getTime() -
          new Date(b.operationDate).getTime(),
      )
      .map((op) => {
        const sign = getOperationSign(op.type);
        const label = getOperationLabel(op.type);

        // ✅ Conversion explicite en nombre
        const amount = Number(op.amount) || 0;
        const signedAmount = amount * sign;
        cumulative += signedAmount;

        return {
          date: dateFrench(op.operationDate),
          type: label,
          signedAmount,
          cumulative,
        };
      })
      .filter((d) => !isNaN(d.signedAmount)); // filtre les lignes invalides
  }, [operations]);

  console.log("📊 Data chart", data);

  // 🧾 Tooltip personnalisé
  const CustomTooltip = ({
    active,
    payload,
  }: {
    active?: boolean;
    payload?: {
      payload: { type: string; signedAmount: number; cumulative: number };
    }[];
  }) => {
    const { colorMode } = useColorMode();

    if (active && payload && payload.length > 0) {
      const entry = payload[0].payload;

      // 🎨 Styles dynamiques selon le mode (clair / sombre)
      const isDark = colorMode === "dark";
      const bgColor = isDark ? "gray.800" : "white";
      const textColor = isDark ? "gray.100" : "gray.800";
      const borderColor = isDark ? "gray.600" : "gray.300";

      return (
        <Box
          p={3}
          bg={bgColor}
          color={textColor}
          border="1px solid"
          borderColor={borderColor}
          borderRadius="md"
          shadow="md"
          minW="200px"
        >
          <strong>{entry.type}</strong>
          <br />
          Montant :{" "}
          {entry.signedAmount.toLocaleString("fr-FR", {
            style: "currency",
            currency: "EUR",
          })}
          <br />
          Valeur après opération :{" "}
          {entry.cumulative.toLocaleString("fr-FR", {
            style: "currency",
            currency: "EUR",
          })}
        </Box>
      );
    }

    return null;
  };
  const currentValue = contract?.currentValue ?? 0;
  const hasData = data.length > 0;

  return (
    <Box mb={6}>
      <Heading as="h4" size="md" mb={3}>
        📊 Synthèse graphique du contrat{" "}
        <Text as="span" fontWeight="normal">
          (valeur{" "}
          {currentValue.toLocaleString("fr-FR", {
            style: "currency",
            currency: "EUR",
          })}
          )
        </Text>
      </Heading>

      <Button
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        mb={3}
        colorScheme="blue"
        variant="outline"
      >
        {isOpen ? "Masquer la courbe" : "Afficher la courbe"}
      </Button>

      <Collapse in={isOpen} animateOpacity>
        {hasData ? (
          <ResponsiveContainer width="100%" height={450}>
            <ComposedChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip content={<CustomTooltip />} />
              <Legend />

              {/* Barres des montants */}
              <Bar dataKey="signedAmount" name="Montant opération" barSize={40}>
                {data.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.signedAmount >= 0 ? "#38A169" : "#E53E3E"} // vert / rouge
                  />
                ))}
              </Bar>

              {/* Ligne cumulée */}
              <Line
                type="monotone"
                dataKey="cumulative"
                name="Valeur cumulée"
                stroke="#2B6CB0"
                strokeWidth={3}
                dot={{ r: 3 }}
              />

              {/* 🔴 Ligne horizontale : valeur réelle du contrat */}
              {currentValue > 0 && (
                <ReferenceLine
                  y={currentValue}
                  stroke="#9B2C2C"
                  strokeDasharray="5 5"
                  strokeWidth={3}
                  label={{
                    value: "Valeur réelle du contrat",
                    position: "right",
                    fill: "#9B2C2C",
                    fontSize: 13,
                  }}
                />
              )}
            </ComposedChart>
          </ResponsiveContainer>
        ) : (
          <Box
            border="1px dashed gray"
            borderRadius="md"
            p={8}
            textAlign="center"
            color="gray.400"
          >
            Aucune opération disponible pour ce contrat.
          </Box>
        )}
      </Collapse>
    </Box>
  );
};

export default ContractOperationsChart;
