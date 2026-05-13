import { StoreApi, UseBoundStore } from "zustand";
import {
  EntityStore,
  handleDelete,
  handleUpdate,
} from "../../functions/functions";
import ReadOnlyEntity from "./ReadOnlyEntity";
import { BaseAPI } from "../../services/constants";
import { BaseEntity, FormProps } from "./interfaces";
import { useNavigate } from "react-router-dom";

type ReadOnlyEntityWrapperProps<T extends BaseEntity> = {
  entity: T;
  entityFields: FormProps;
  cacheKey: string[];
  endpoint: string;
  path: BaseAPI;
  useStore: UseBoundStore<StoreApi<EntityStore<T>>>;
  customLabel?: string;
  entityName: string;
};

const ReadOnlyEntityWrapper = <T extends BaseEntity>({
  entity,
  entityFields,
  cacheKey,
  endpoint,
  path,
  useStore,
  customLabel,
  entityName,
}: ReadOnlyEntityWrapperProps<T>) => {
  const navigate = useNavigate();
  return (
    <ReadOnlyEntity<T>
      path={path}
      entity={entity}
      fields={entityFields}
      cacheKey={cacheKey}
      endpoint={endpoint}
      onDeleteCallback={() => handleDelete<T>(endpoint, useStore, navigate)}
      onUpdateCallback={() => handleUpdate<T>(entity, useStore)}
      customLabel={customLabel}
      entityName={entityName}
    />
  );
};

export default ReadOnlyEntityWrapper;
