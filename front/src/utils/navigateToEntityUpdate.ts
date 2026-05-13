import { useNavigate } from "react-router";
import { UseBoundStore } from "zustand";
import { StoreApi } from "zustand/vanilla";

// le store est typé dynamiquement et ne sera pas contraint
export const useNavigateToEntityUpdate = <
  TEntity extends { id: number },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  TStore extends UseBoundStore<StoreApi<any>>,
>(
  store: TStore,
  routePrefix: string,
) => {
  const navigate = useNavigate();

  return (entity: TEntity) => {
    const { setEntityId, setEntity, setEntityForm } = store.getState();
    setEntityId(entity.id);
    setEntity(entity);
    setEntityForm({ ...entity });
    navigate(`/${routePrefix}/${entity.id}`);
  };
};
