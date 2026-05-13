/* eslint-disable react-hooks/static-components */
import React, { useState } from "react";
import {
  ComposedChart,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Bar,
  ResponsiveContainer,
  Customized,
} from "recharts";
import { useColorMode, Button, ButtonGroup, Box } from "@chakra-ui/react";

interface CandlestickData {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

interface CandlestickChartProps {
  data: CandlestickData[];
  height?: number;
  currency?: string;
}

type CandlePayload = {
  open?: number;
  close?: number;
  high?: number;
  low?: number;
};

type CandleShapeProps = {
  x?: number;
  y?: number;
  width?: number;
  payload?: CandlePayload;
};

const CustomizedCandles = (props: CandleShapeProps) => {
  const { x = 0, y = 0, width = 0, payload } = props;
  if (
    payload == null ||
    typeof payload.open !== "number" ||
    typeof payload.close !== "number" ||
    typeof payload.high !== "number" ||
    typeof payload.low !== "number"
  )
    return null;

  const MIN_CANDLE_HEIGHT = 4;
  const MIN_WICK_HEIGHT = 6;

  const isFlat = payload.open === payload.close && payload.high === payload.low;

  const color = isFlat
    ? "#9e9e9e"
    : payload.close > payload.open
      ? "#26a69a"
      : "#ef5350";
  const lineX = x + width / 2;

  const top = Math.min(payload.open, payload.close);
  const bottom = Math.max(payload.open, payload.close);
  const candleY = y + Math.max(0, payload.high - bottom);
  const candleHeight = Math.max(MIN_CANDLE_HEIGHT, Math.abs(bottom - top));

  const wickTopY = y;
  const wickBottomY = y + Math.max(MIN_WICK_HEIGHT, payload.high - payload.low);

  return (
    <g>
      <line
        x1={lineX}
        x2={lineX}
        y1={wickTopY}
        y2={wickBottomY}
        stroke={color}
        strokeWidth={2}
      />
      <rect
        x={x}
        y={candleY}
        width={width}
        height={candleHeight}
        fill={color}
        rx={1}
      />
    </g>
  );
};

// Format nombre FR à 7 décimales + espace + devise (sans arrondi inutile)
function formatMontant7(val: number, currency: string = "EUR") {
  if (val == null) return "";
  return (
    val.toLocaleString("fr-FR", {
      minimumFractionDigits: 7,
      maximumFractionDigits: 7,
    }) +
    " " +
    (currency === "EUR" ? "€" : currency)
  );
}
const formatDate = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleDateString("fr-FR");
};
const formatVolume = (val?: number) =>
  val !== undefined && val !== null ? val.toLocaleString("fr-FR") : "";

const CandlestickChart: React.FC<CandlestickChartProps> = ({
  data,
  height = 400,
  currency = "EUR",
}) => {
  const { colorMode } = useColorMode();
  // Paliers de zoom : nombre de jours affichés
  const ZOOM_LEVELS = [30, 60, 120, 180, 365, data.length];
  const [zoomIdx, setZoomIdx] = useState(3); // 0 = plus zoomé, dernier = tout
  const [windowEnd, setWindowEnd] = useState(data.length);

  // Taille et position de la fenêtre visible
  const windowSize = ZOOM_LEVELS[zoomIdx] || data.length;
  const windowStart = Math.max(0, windowEnd - windowSize);
  const dataWindow = data.slice(windowStart, windowEnd);

  // Déplacement dans le graphique
  const pan = (dir: "left" | "right") => {
    const delta = Math.floor(windowSize / 3);
    let newEnd = dir === "left" ? windowEnd - delta : windowEnd + delta;
    newEnd = Math.max(windowSize, Math.min(newEnd, data.length));
    setWindowEnd(newEnd);
  };

  const zoomIn = () => {
    if (zoomIdx > 0) setZoomIdx(zoomIdx - 1);
  };
  const zoomOut = () => {
    if (zoomIdx < ZOOM_LEVELS.length - 1) setZoomIdx(zoomIdx + 1);
  };
  const resetZoom = () => {
    setZoomIdx(ZOOM_LEVELS.length - 1);
    setWindowEnd(data.length);
  };

  // Remet la fenêtre à droite si zoom changé
  React.useEffect(() => {
    setWindowEnd(data.length);
  }, [zoomIdx, data.length]);

  const min = Math.min(
    ...dataWindow.map((d) => d.low ?? d.close ?? d.open ?? 0),
  );
  const max = Math.max(
    ...dataWindow.map((d) => d.high ?? d.close ?? d.open ?? 0),
  );
  const padding = (max - min) * 0.05;

  const CustomTooltip = ({
    active,
    payload,
    label,
  }: {
    active?: boolean;
    payload?: Array<{ payload?: CandlestickData }>;
    label?: string;
  }) => {
    if (!active || !payload || !payload.length) return null;
    const candle = payload[0]?.payload;
    if (!candle) return null;
    if (!candle || !label) return null;

    return (
      <div
        style={{
          backgroundColor: colorMode === "dark" ? "#23272f" : "#fff",
          color: colorMode === "dark" ? "#fff" : "#222",
          padding: "10px",
          border: "1px solid #888",
          fontSize: "13px",
          borderRadius: 4,
        }}
      >
        <div>
          <strong>{formatDate(label ?? "")}</strong>
        </div>
        <div>Ouverture : {formatMontant7(candle.open, currency)}</div>
        <div>Haut : {formatMontant7(candle.high, currency)}</div>
        <div>Bas : {formatMontant7(candle.low, currency)}</div>
        <div>Fermeture : {formatMontant7(candle.close, currency)}</div>
        {candle.volume !== undefined && (
          <div>Volume : {formatVolume(candle.volume)}</div>
        )}
      </div>
    );
  };

  return (
    <div
      style={{
        background: colorMode === "dark" ? "#23272f" : "#fff",
        borderRadius: 16,
        padding: 8,
        boxShadow:
          colorMode === "dark" ? "0 4px 16px #1a202c30" : "0 4px 24px #0002",
      }}
    >
      <Box mb={2} display="flex" gap={2} alignItems="center">
        <ButtonGroup size="sm" isAttached>
          <Button onClick={zoomIn} isDisabled={zoomIdx === 0}>
            🔎 +
          </Button>
          <Button
            onClick={zoomOut}
            isDisabled={zoomIdx === ZOOM_LEVELS.length - 1}
          >
            🔍 -
          </Button>
          <Button
            onClick={resetZoom}
            isDisabled={zoomIdx === ZOOM_LEVELS.length - 1}
          >
            🔄
          </Button>
        </ButtonGroup>
        <ButtonGroup size="sm" isAttached>
          <Button onClick={() => pan("left")} isDisabled={windowStart === 0}>
            ⬅️
          </Button>
          <Button
            onClick={() => pan("right")}
            isDisabled={windowEnd === data.length}
          >
            ➡️
          </Button>
        </ButtonGroup>
        <span style={{ marginLeft: 8, fontSize: 13, color: "#888" }}>
          {windowSize} jours affichés
        </span>
      </Box>
      <ResponsiveContainer width="100%" height={height}>
        <ComposedChart data={dataWindow}>
          <CartesianGrid strokeDasharray="3 3" stroke="#ddd" />
          <XAxis
            dataKey="time"
            tickFormatter={formatDate}
            minTickGap={20}
            tick={{ fontSize: 13 }}
          />
          <YAxis
            domain={[min - padding, max + padding]}
            tickFormatter={(v) => formatMontant7(v, currency)}
            width={110}
            yAxisId="left"
            tick={{ fontSize: 13 }}
            label={{ value: "Cours", angle: -90, position: "insideLeft" }}
          />
          <Bar
            yAxisId="left"
            dataKey="close"
            fill="transparent"
            shape={<Customized component={CustomizedCandles} />}
          />
          <Tooltip content={<CustomTooltip />} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
};

export default CandlestickChart;
