// ImportTwelveButton.tsx
import { Button, useToast } from "@chakra-ui/react";
import { FinancialSupportForm } from "../../datas/dataFinancialSupports";
import { useFinancialSupportStore } from "../../storeEntity";

const ImportTwelveButton = () => {
  const { entityForm, setEntityForm } = useFinancialSupportStore();
  const toast = useToast();

  const handleImport = async () => {
    const isin = entityForm.isin;
    if (!isin || isin.trim() === "") {
      toast({
        title: "ISIN manquant",
        description:
          "Veuillez renseigner un ISIN pour importer depuis Twelve Data.",
        status: "warning",
      });
      return;
    }

    try {
      const res = await fetch(
        `/api/financialSupports/searchByIsinFromTwelve?isin=${encodeURIComponent(
          isin
        )}`
      );

      if (!res.ok) {
        const msg = await res.text();
        throw new Error(`Erreur serveur : ${msg}`);
      }

      const { dto, symbol } = await res.json();

      if (!dto) {
        toast({
          title: "Aucun résultat",
          description: "Aucune donnée Twelve Data trouvée pour cet ISIN.",
          status: "warning",
        });
        return;
      }

      setEntityForm((prev: FinancialSupportForm) => ({
        ...prev,
        ...dto,
      }));

      toast({
        title: "✅ Données Twelve importées",
        description: symbol ? `Symbole : ${symbol}` : undefined,
        status: "success",
      });
    } catch (err) {
      toast({
        title: "Erreur d'import",
        description: (err as Error).message,
        status: "error",
      });
    }
  };

  return (
    <Button onClick={handleImport} mt={2}>
      Importer depuis Twelve Data
    </Button>
  );
};

export default ImportTwelveButton;
