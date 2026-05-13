// hooks/useEntityLoader.ts
import { useEffect } from "react";
import { useParams } from "react-router-dom";

export function useEntityLoader<T extends { id?: number }>(
  endpoint: string,
  store: {
    entity: Partial<T>;
    setEntity: (entity: Partial<T>) => void;
    setEntityForm: (
      form: Partial<T> | ((prev: Partial<T>) => Partial<T>),
    ) => void;
    setEntityId: (id: number) => void;
  },
  idParamName: string = "id",
) {
  const params = useParams();
  const id = Number(params[idParamName]);

  useEffect(() => {
    if (!id || store.entity?.id === id) return;

    fetch(`/api/${endpoint}/${id}`)
      .then((res) => res.json())
      .then((data: Partial<T>) => {
        store.setEntityForm(data);
        store.setEntity(data);
        store.setEntityId(data.id ?? 0);
      })
      .catch((err) => {
        console.error("❌ Erreur de chargement entity :", err);
      });
  }, [id, endpoint, store]);
}
