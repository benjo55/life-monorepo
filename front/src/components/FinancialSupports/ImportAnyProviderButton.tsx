import { Button, useToast } from "@chakra-ui/react";
import { useFinancialSupportStore } from "../../storeEntity";
import { FinancialSupportForm } from "../../datas/dataFinancialSupports";

const ImportAnyProviderButton = () => {
  const { entityForm, setEntityForm } = useFinancialSupportStore();
  const toast = useToast();

  const handleImport = async () => {
    const isin = entityForm.isin;
    if (!isin || isin.trim() === "") {
      toast({
        title: "ISIN manquant",
        description: "Veuillez renseigner un ISIN pour importer.",
        status: "warning",
      });
      return;
    }

    let imported = false;
    let lastError = "";

    // 1. Twelve Data
    try {
      const res = await fetch(
        `/api/financialSupports/searchByIsinFromTwelve?isin=${encodeURIComponent(
          isin
        )}`
      );
      if (res.ok) {
        const { dto, symbol } = await res.json();
        if (dto) {
          setEntityForm((prev: FinancialSupportForm) => ({
            ...prev,
            ...dto,
          }));
          toast({
            title: "✅ Données Twelve Data importées",
            description: symbol ? `Symbole : ${symbol}` : undefined,
            status: "success",
          });
          imported = true;
        }
      } else {
        lastError = await res.text();
      }
    } catch (err) {
      lastError = (err as Error).message;
    }
    if (imported) return;

    // 2. EOD
    try {
      const res = await fetch(
        `/api/financialSupports/searchByIsinWithHistory?isin=${encodeURIComponent(
          isin
        )}`
      );
      if (res.ok) {
        const { dto, ticker } = await res.json();
        if (dto) {
          setEntityForm((prev: FinancialSupportForm) => ({
            ...prev,
            ...dto,
          }));
          toast({
            title: "✅ Données EOD importées",
            description: ticker ? `Ticker : ${ticker}` : undefined,
            status: "success",
          });
          imported = true;
        }
      } else {
        lastError = await res.text();
      }
    } catch (err) {
      lastError = (err as Error).message;
    }
    if (imported) return;

    // 3. Yahoo Finance (fallback)
    try {
      const res = await fetch(
        `/api/financialSupports/searchByIsinCombined?isin=${encodeURIComponent(
          isin
        )}`
      );
      if (res.ok) {
        const { dto, ticker } = await res.json();
        if (dto) {
          setEntityForm((prev: FinancialSupportForm) => ({
            ...prev,
            ...dto,
          }));
          toast({
            title: "✅ Données Yahoo Finance importées",
            description: ticker ? `Ticker : ${ticker}` : undefined,
            status: "success",
          });
          imported = true;
        }
      } else {
        lastError = await res.text();
      }
    } catch (err) {
      lastError = (err as Error).message;
    }

    // Si aucun provider n'a marché
    if (!imported) {
      toast({
        title: "Aucune donnée trouvée",
        description:
          lastError || "Impossible d'importer depuis les trois providers.",
        status: "error",
      });
    }
  };

  return (
    <Button onClick={handleImport} mt={2}>
      Importer automatiquement (TwelveData → EOD → Yahoo)
    </Button>
  );
};

export default ImportAnyProviderButton;
//
