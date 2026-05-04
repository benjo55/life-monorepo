import { Button } from "@chakra-ui/react";
import useEntity from "../../hooks/useEntity";

// Props : ticker = code/isin Yahoo ; id = id du support ; endpoint/queryKey = ton endpoint et clé
const ImportYahooButton = ({
  ticker,
  id,
  endpoint,
  queryKey,
}: {
  ticker: string;
  id: number | string;
  endpoint: string;
  queryKey: string;
}) => {
  const { refetch, isFetching } = useEntity({
    endpoint,
    queryKey,
    id,
    enabled: false, // le fetch ne se fait qu'à la demande
  });

  const handleImport = async () => {
    const res = await fetch(`/api/financialSupports/import/yahoo/${ticker}`, {
      method: "POST",
    });
    if (res.ok) {
      await refetch(); // recharge les données de l’entité
      // Optionnel : toast success ici
    } else {
      // Optionnel : toast erreur ici
    }
  };

  return (
    <Button onClick={handleImport} disabled={isFetching}>
      Importer depuis Yahoo
    </Button>
  );
};

export default ImportYahooButton;
