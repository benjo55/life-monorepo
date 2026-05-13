import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import useQueryStore from "../storeQuery";

/**
 * Réinitialise le query store si aucun état `preserveFilters` n'est présent dans la navigation
 * À utiliser dans un composant de liste (ex: Persons, Contracts...)
 */
const usePreservedQueryReset = () => {
  const location = useLocation();
  const { resetQuery } = useQueryStore();

  useEffect(() => {
    if (!location.state?.preserveFilters) {
      resetQuery();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
};

export default usePreservedQueryReset;
