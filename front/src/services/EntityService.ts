import useEntityCreate from "../hooks/useEntityCreate";
import { baseLife } from "./constants";

class EntityService<T> {
  private endpoint: string;
  private cacheKey: string[];

  constructor(endpoint: string, cacheKey: string[]) {
    this.endpoint = endpoint;
    this.cacheKey = cacheKey;
  }

  createEntity(entity: T, onSuccess?: (entity: T) => void) {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const entityCreate = useEntityCreate<T>(
      baseLife,
      this.endpoint,
      this.cacheKey,
      onSuccess || (() => {}),
    );
    entityCreate.mutate(entity);
  }
}

export default EntityService;
