import { Button, useToast } from "@chakra-ui/react";
import useEntity from "../../hooks/useEntity";

const ImportEodButton = ({
  isin,
  id,
  endpoint,
  queryKey,
}: {
  isin?: string;
  id: number | string;
  endpoint: string;
  queryKey: string;
}) => {
  const { refetch, isFetching } = useEntity({
    endpoint,
    queryKey,
    id,
    enabled: false,
  });

  const toast = useToast();

  const handleImport = async () => {
    if (!isin || isin.trim() === "") {
      toast({
        title: "ISIN manquant",
        description: "Impossible d'importer sans ISIN.",
        status: "warning",
      });
      return;
    }

    const res = await fetch(
      `/api/financialSupports/${id}/import/eod?isin=${encodeURIComponent(
        isin
      )}`,
      { method: "POST" }
    );

    if (res.ok) {
      await refetch();
      toast({
        title: "✅ Historique EOD importé",
        description: `Données récupérées pour l'ISIN ${isin}`,
        status: "success",
      });
    } else {
      const msg = await res.text();
      toast({
        title: "Erreur lors de l'import",
        description: msg,
        status: "error",
      });
    }
  };

  return (
    <Button
      onClick={handleImport}
      isLoading={isFetching}
      loadingText="Import..."
    >
      Importer historique EOD
    </Button>
  );
};

export default ImportEodButton;
