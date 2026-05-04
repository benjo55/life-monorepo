import { Box, Spinner, useColorModeValue } from "@chakra-ui/react";
import {
  CartesianGrid,
  Line,
  LineChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  formatDateFr,
  formatDateFrCapitalize,
  formatNumberFr,
} from "../../functions/functions";
import useEntities from "../../hooks/useEntities";
import { ENDPOINTS } from "../../services/constants";
import { HistoryPoint } from "./FinancialSupportChart";
import { usePerformance } from "./usePerformance";

type Props = {
  id: number;
};

const FinancialSupportMiniChart = ({ id }: Props) => {
  const {
    data: history,
    isLoading,
    isError,
  } = useEntities<HistoryPoint>({
    endpoint: `${ENDPOINTS.FINANCIALSUPPORTS}/${id}/history`,
    queryKey: ["supportHistory", id],
    enabled: !!id && id > 0,
  });

  const gridColor = useColorModeValue("#E2E8F0", "#2D3748");
  const axisColor = useColorModeValue("#718096", "#A0AEC0");
  const lineColor = useColorModeValue("#3182CE", "#63B3ED");

  // 🔥 SAFE DATA (toujours défini)
  const safeHistory = history ?? [];

  // 🔹 Filtre
  const filtered = safeHistory.filter(
    (d) =>
      d.date &&
      d.open !== null &&
      d.high !== null &&
      d.low !== null &&
      d.close !== null,
  );

  // 🔹 Format (toujours exécuté)
  const formatted = filtered.map((d) => ({
    time: d.date.substring(0, 10),
    close: d.close!,
  }));

  // 🔹 Y axis safe
  const maxValue =
    formatted.length > 0 ? Math.max(...formatted.map((d) => d.close ?? 0)) : 0;

  const yAxisWidth = maxValue >= 10000 ? 60 : maxValue >= 1000 ? 50 : 40;

  // 🔥 HOOK TOUJOURS APPELÉ (clé du fix)
  const { performance, startDate, maxPerf, minPerf } =
    usePerformance(formatted);

  // ✅ ENSUITE seulement les returns conditionnels
  if (isLoading) return <Spinner />;
  if (isError) return <div>Erreur de chargement de l'historique.</div>;
  if (safeHistory.length === 0) return <div>Aucune donnée historique.</div>;
  if (filtered.length === 0)
    return <div>Données historiques inexploitables.</div>;

  return (
    <Box w="400px" h="240px" overflow="hidden">
      {/* 🔹 HEADER PERF */}
      <Box mb={1} fontSize="sm" lineHeight="1.1">
        {performance !== null && startDate ? (
          <Box>
            Perf depuis{" "}
            {startDate.toLocaleDateString("fr-FR", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}{" "}
            :{" "}
            <Box
              as="span"
              fontWeight="bold"
              color={performance >= 0 ? "green.400" : "red.400"}
            >
              {performance >= 0 ? "+" : ""}
              {performance.toFixed(2)} %
            </Box>
            {"  "}•{"  "}
            <Box as="span" fontSize="xs" fontWeight="bold" color="green.400">
              ↑ {maxPerf !== null ? `${maxPerf.toFixed(1)}%` : "-"}
            </Box>
            {"  "}
            <Box as="span" fontSize="xs" fontWeight="bold" color="red.400">
              ↓ {minPerf !== null ? `${minPerf.toFixed(1)}%` : "-"}
            </Box>
          </Box>
        ) : (
          <Box color="gray.400">Performance : N/A</Box>
        )}
      </Box>

      {/* 🔹 CHART */}
      <LineChart
        width={400}
        height={240}
        data={formatted}
        margin={{ top: 5, right: 0, left: 0, bottom: 35 }}
      >
        <CartesianGrid stroke={gridColor} strokeDasharray="3 3" />

        <XAxis
          dataKey="time"
          angle={-35}
          textAnchor="end"
          height={50}
          interval="preserveStartEnd"
          tick={{ fontSize: 10, fill: axisColor }}
          tickLine={false}
          axisLine={false}
          padding={{ left: 10, right: 10 }}
          tickFormatter={(value) =>
            formatDateFr(value, {
              day: "2-digit",
              month: "2-digit",
            })
          }
        />

        <YAxis
          domain={["auto", "auto"]}
          width={yAxisWidth}
          tickLine={false}
          axisLine={false}
          tick={{ fontSize: 10, fill: axisColor }}
          tickFormatter={(value) =>
            typeof value === "number"
              ? formatNumberFr(value, { currency: true })
              : "-"
          }
        />

        <Tooltip
          contentStyle={{
            fontSize: "12px",
            borderRadius: "8px",
          }}
          formatter={(value, name) => [
            typeof value === "number"
              ? `${formatNumberFr(value, { currency: true })}`
              : "-",
            name === "close" ? "Fermeture" : name,
          ]}
          labelFormatter={(label) => formatDateFrCapitalize(label)}
        />

        <Line
          type="monotone"
          dataKey="close"
          stroke={lineColor}
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4 }}
          isAnimationActive={false}
        />
      </LineChart>
    </Box>
  );
};

export default FinancialSupportMiniChart;
