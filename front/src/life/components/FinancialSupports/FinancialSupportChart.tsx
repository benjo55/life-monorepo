import { Spinner } from "@chakra-ui/react";
import CandlestickChart from "./CandlestickChart";
import useEntities from "../../hooks/useEntities";
import { ENDPOINTS } from "../../services/constants";

export interface HistoryPoint {
  date: string;
  open: number | null;
  high: number | null;
  low: number | null;
  close: number | null;
  volume?: number | null; // <-- Ajout volume
  // currency?: string; // <-- (Optionnel)
}

const FinancialSupportChart = ({ id }: { id: number }) => {
  const {
    data: history,
    isLoading,
    isError,
  } = useEntities<HistoryPoint>({
    endpoint: `${ENDPOINTS.FINANCIALSUPPORTS}/${id}/history`,
    queryKey: ["supportHistory", id],
    enabled: !!id && id > 0,
  });

  if (isLoading) return <Spinner />;
  if (isError) return <div>Erreur de chargement de l'historique.</div>;
  if (!history || history.length === 0)
    return <div>Aucune donnée historique.</div>;

  // Filtre uniquement les points valides
  const filtered = history.filter(
    (d) =>
      d.date &&
      d.open !== null &&
      d.high !== null &&
      d.low !== null &&
      d.close !== null,
  );

  if (filtered.length === 0)
    return <div>Données historiques inexploitables.</div>;

  // Mappe toutes les données pour la chart, avec volume (et currency si besoin)
  const formatted = filtered.map((d) => ({
    time: d.date.substring(0, 10), // YYYY-MM-DD
    open: d.open!,
    high: d.high!,
    low: d.low!,
    close: d.close!,
    volume: d.volume ?? undefined, // <-- Ajout volume
    // currency: d.currency // <-- (Optionnel)
  }));

  // Passe currency si tu veux (par ex. depuis un contexte/parent)
  // return <CandlestickChart data={formatted} currency="EUR" />;
  return <CandlestickChart data={formatted} />;
};

export default FinancialSupportChart;
