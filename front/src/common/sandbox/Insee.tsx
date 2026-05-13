import React, { useEffect, useState } from "react";
import APIClient from "../../services/api-client";
import { ENDPOINTS, baseInsee } from "../../services/constants";

// Votre token d'accès
const token = "pgCCRlgwYfgBhJn8l8fMPPXdIqIa";

// Initialiser le client
const inseeClient = new APIClient(ENDPOINTS.COMMUNES, baseInsee, token);

const Insee: React.FC = () => {
  const [data, setData] = useState<unknown[]>([]); // Stocker les données de l'API
  const [loading, setLoading] = useState<boolean>(true); // Indiquer si les données sont en cours de chargement
  const [error, setError] = useState<string | null>(null); // Stocker les erreurs éventuelles

  useEffect(() => {
    // Fonction pour récupérer les données
    const fetchData = async () => {
      try {
        const result = await inseeClient.getAll({
          params: { dateCreation: "2020-01-01", filtreNom: "Paris" },
        });
        setData(result.items); // Stocker les données dans l'état
        setLoading(false); // Marquer comme terminé
      } catch (err: unknown) {
        const message =
          typeof err === "object" && err !== null && "message" in err
            ? String((err as { message?: string }).message ?? "Erreur inconnue")
            : "Erreur inconnue";
        setError(message);
        setLoading(false); // Marquer comme terminé, même en cas d'erreur
      }
    };

    fetchData();
  }, []); // Exécuté uniquement au montage du composant

  // Affichage conditionnel en fonction de l'état
  if (loading) return <div>Chargement des données...</div>;
  if (error) return <div>Erreur : {error}</div>;

  return (
    <div>
      <h1>Historique des Communes</h1>
      <ul>
        {data.map((item, index) => (
          <li key={index}>
            {JSON.stringify(item, null, 2)}{" "}
            {/* Ajustez selon le format des données */}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Insee;
