import { useNavigate } from "react-router-dom";
import { StoreApi, UseBoundStore } from "zustand";
import { EntityStore } from "../storeEntity";

interface UseEntityActionsProps<T, U> {
  store: UseBoundStore<StoreApi<EntityStore<T, U>>>;
  endpoint: string;
}

const useEntityActions = <T, U>({
  store,
  endpoint,
}: UseEntityActionsProps<T, U>) => {
  const navigate = useNavigate();
  const { setEntity, setEntityForm, setEntityId } = store(
    ({ setEntity, setEntityForm, setEntityId }) => ({
      setEntity,
      setEntityForm,
      setEntityId,
    })
  );

  const handleUpdate = (entity: T & { id: number }) => {
    setEntityId(entity.id);
    setEntity(entity);
    setEntityForm(entity as Partial<U>);
    navigate(`/${endpoint}/${entity.id}`);
  };

  const handleDetails = (entity: T & { id: number }) => {
    setEntityId(0);
    setEntity(entity);
    navigate(`/${endpoint}/${entity.id}`);
  };

  return { handleUpdate, handleDetails };
};

export default useEntityActions;
