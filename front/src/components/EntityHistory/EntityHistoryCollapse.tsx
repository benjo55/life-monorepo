import { useState } from "react";
import { Box, Button, Collapse, Text } from "@chakra-ui/react";
import EntityHistoryTimeline from "./EntityHistoryTimeline";
import useEntityHistory from "../../hooks/useEntityHistory";
import { valueFormatter } from "../../functions/functions"; // Assurez-vous que ce chemin est correct

type Props = {
  entityName: string;
  entityId: number;
  maxVisible?: number;
};

const EntityHistoryCollapse: React.FC<Props> = ({
  entityName,
  entityId,
  maxVisible = 50,
}) => {
  const [show, setShow] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const {
    data: history,
    isLoading,
    error,
  } = useEntityHistory(entityName, entityId);

  const handleToggleCollapse = () => {
    setShow((prev) => !prev);
    setShowAll(false); // reset à chaque ouverture
  };

  if (!entityId) return null;

  // 🔥 Trie AVANT de couper !
  const sortedHistory = history
    ? [...history].sort(
        (a, b) =>
          new Date(b.modifiedAt).getTime() - new Date(a.modifiedAt).getTime()
      )
    : [];

  return (
    <Box my={6}>
      <Button
        onClick={handleToggleCollapse}
        size="sm"
        mb={2}
        colorScheme="blue"
      >
        {show
          ? "Masquer l’historique"
          : "Afficher l’historique des modifications"}
      </Button>
      <Collapse in={show} animateOpacity>
        {isLoading && <Text>Chargement…</Text>}
        {error && <Text color="red.500">Erreur lors du chargement</Text>}
        {sortedHistory.length === 0 && (
          <Text>Aucune évolution enregistrée.</Text>
        )}
        {sortedHistory.length > 0 && (
          <>
            <EntityHistoryTimeline
              entityName={entityName}
              entityId={entityId}
              history={
                showAll ? sortedHistory : sortedHistory.slice(0, maxVisible)
              }
              valueFormatter={valueFormatter}
            />
            {sortedHistory.length > maxVisible && (
              <Button
                mt={4}
                size="xs"
                colorScheme="blue"
                onClick={() => setShowAll((v) => !v)}
              >
                {showAll
                  ? `Afficher moins`
                  : `Voir plus (${
                      sortedHistory.length - maxVisible
                    } autres modif${
                      sortedHistory.length - maxVisible > 1 ? "s" : ""
                    })`}
              </Button>
            )}
          </>
        )}
      </Collapse>
    </Box>
  );
};

export default EntityHistoryCollapse;
